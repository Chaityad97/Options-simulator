from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView,
    CustomTokenObtainPairView,
    LogoutView,
    UserDetailView,
    get_strikes,
    iv_surface,
    option_chain,
    get_expiry_dates,
    simulate_strategy_view,
    spot_price
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('user/', UserDetailView.as_view(), name='user_detail'),
    path("option-chain/<str:symbol>/<str:expiry>/", option_chain, name="option_chain"),
    path('option-chain/', option_chain),

     path("simulate/", simulate_strategy_view),
     path("spot/<str:symbol>/", spot_price),
     path("strikes/<str:symbol>/<str:expiry>/",get_strikes,name="get_strikes"),
     path("iv-surface/<str:symbol>/", iv_surface, name="iv_surface"),


    path('expiries/<str:symbol>/', get_expiry_dates, name='get_expiry_dates'),
]

