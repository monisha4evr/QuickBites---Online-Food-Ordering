from django.urls import path
from . import views
urlpatterns = [
    path('',views.cart_details),
    path('items/add/', views.add_to_cart),
    path('items/<int:id>/update/',views.cart_update),
    path('items/<int:id>/delete/',views.cart_delete),
    path('clear/', views.clear_cart),
    path('coupon/apply/', views.apply_coupon),
    
]