from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView


urlpatterns = [
    path('sign_up/',views.sign_up),
    path('sign_in/',views.sign_in),
    path('token/refresh/',TokenRefreshView.as_view()),
    path("set-password/<uidb64>/<token>/", views.set_password),
    
    path('addresses/',views.list_address),
    path('addresses/add/',views.add_address),
    path('addresses/update/<int:id>/',views.update_address),
    path('addresses/delete/<int:pk>/',views.delete_address),
    
    path("addresses/default/", views.default_address),
    path("addresses/set-default/<int:id>/", views.set_default_address),
    
    path("profile/", views.customer_profile),
    path("profile/update/", views.update_customer_profile),
]

