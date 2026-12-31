package expo.modules.scdblocker

import android.accessibilityservice.AccessibilityService
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import android.view.accessibility.AccessibilityEvent
import android.widget.Toast
import org.json.JSONArray
import java.util.Calendar
import java.util.TimeZone

/** What to look for in one app. The screen counts as blocked when every view ID is visible. */
private class Target(val platform: String, val label: String, val viewIds: List<String>)

private val TARGETS = mapOf(
  "com.instagram.android" to Target("instagram", "Reels", listOf("clips_viewer_view_pager", "clips_tab")),
  "com.google.android.youtube" to Target("youtube", "Shorts", listOf("reel_watch_player")),
)

/** Presses Back on short-video screens while the saved rule for that app applies. */
class ScdService : AccessibilityService() {
  private val handler = Handler(Looper.getMainLooper())
  private var pending = false
  private var attempts = 0
  private var lastBack = 0L

  private val check = Runnable {
    pending = false
    val root = rootInActiveWindow
    val pkg = root?.packageName?.toString()
    val target = TARGETS[pkg]
    val onShort = root != null && target != null &&
      target.viewIds.all { id -> root.findAccessibilityNodeInfosByViewId("$pkg:id/$id").any { it.isVisibleToUser } }
    if (!onShort) {
      attempts = 0
    } else if (ruleApplies(target!!.platform) && attempts < 2 && SystemClock.elapsedRealtime() - lastBack > 1500) {
      // At most two tries, so Back can never loop.
      attempts++
      lastBack = SystemClock.elapsedRealtime()
      val ok = performGlobalAction(GLOBAL_ACTION_BACK)
      Log.d("SCD", "blocked ${target.platform}, back=$ok")
      Toast.makeText(this, "${target.label} is blocked right now", Toast.LENGTH_SHORT).show()
    }
  }

  private fun ruleApplies(platform: String): Boolean = try {
    val json = getSharedPreferences("scd", Context.MODE_PRIVATE).getString("rules", "[]")
    val rules = JSONArray(json)
    (0 until rules.length()).map { rules.getJSONObject(it) }.any { rule ->
      rule.getString("platform") == platform && rule.getBoolean("enabled") &&
        inSchedule(rule.getJSONArray("days"), minutes(rule.getString("start")),
          minutes(rule.getString("end")), rule.getString("timezone"))
    }
  } catch (e: Exception) {
    false // unsure means allow
  }

  private fun minutes(time: String): Int {
    val parts = time.split(":")
    return parts[0].toInt() * 60 + parts[1].toInt()
  }

  private fun inSchedule(days: JSONArray, start: Int, end: Int, zone: String): Boolean {
    val now = Calendar.getInstance(TimeZone.getTimeZone(zone))
    val minute = now.get(Calendar.HOUR_OF_DAY) * 60 + now.get(Calendar.MINUTE)
    val today = (now.get(Calendar.DAY_OF_WEEK) + 5) % 7 // 0 = Monday
    val set = (0 until days.length()).map { days.getInt(it) }.toSet()
    return when {
      start == end -> today in set
      start < end -> today in set && minute >= start && minute < end
      // Overnight: the early hours belong to the day it started.
      else -> (today in set && minute >= start) || ((today + 6) % 7 in set && minute < end)
    }
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent) {
    if (pending) return
    pending = true
    handler.postDelayed(check, 300)
  }

  override fun onInterrupt() {}

  override fun onDestroy() {
    handler.removeCallbacks(check)
    super.onDestroy()
  }
}
