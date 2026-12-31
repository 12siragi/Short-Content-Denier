package expo.modules.scdblocker

import android.content.Context
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ScdBlockerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ScdBlocker")

    Function("setRules") { json: String ->
      appContext.reactContext
        ?.getSharedPreferences("scd", Context.MODE_PRIVATE)
        ?.edit()?.putString("rules", json)?.apply()
      Unit
    }
  }
}
