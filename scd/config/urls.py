from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from blocker import views

class Login(TokenObtainPairView):
    throttle_scope = "auth"

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/register/", views.Register.as_view()),
    path("api/token/", Login.as_view()),
    path("api/token/refresh/", TokenRefreshView.as_view()),
    path("api/me/", views.Me.as_view()),
    path("api/devices/", views.Devices.as_view()),
    path("api/rules/", views.Rules.as_view()),
    path("api/rules/<str:platform>/", views.RuleDetail.as_view()),
    path("api/stats/", views.Stats.as_view()),
    path("api/detector-configs/", views.Configs.as_view()),
]
