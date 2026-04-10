from django.urls import path
from . import views

urlpatterns = [
    # path('checkout/',views.checkout),
    # path('update/<int:id>/',views.order_update),
    # path('delete/<int:id>/',views.order_delete),
    # path('list/',views.order_list),
    # path('details/<int:id>/',views.order_details),
    # path('payment/create/',views.payment_create),
    # path('payment/verify/',views.payment_verify),
    # path('payment/failure/',views.payment_failure),
    path("create/", views.create_order_from_cart),
    path("my-orders/", views.my_orders),
    path("<int:id>/", views.order_details),
    
    # restaurant side
    path("restaurant/orders/", views.restaurant_orders),
    path("restaurant/orders/<int:id>/", views.restaurant_order_detail),
    path("restaurant/orders/<int:id>/status/", views.update_order_status),
    
    #Admin side
    path("admin/orders/", views.admin_order_list),
    # path("admin/orders/<int:id>/status/", views.admin_update_order_status),
]
