from django.urls import path
from . import views

urlpatterns = [
    path('partner/request/', views.partner_request_create, name='partner-request-create'),
    path('partner/requests/', views.partner_request_list, name='partner-request-list'),
    path("partner/request/pending/", views.pending_partner_requests),
    path("partner/request/<int:id>/approve/", views.approve_partner_request),
    path("partner/request/<int:id>/reject/", views.reject_partner_request),


    path("admin/restaurants/", views.admin_restaurant_list),
    path("list/", views.owner_restaurant_list),
    path("details/<int:id>/", views.restaurant_details),
    path("add/", views.add_restaurant),
    path("approve/<int:id>/", views.approve_restaurant),
    path("update/<int:id>/", views.update_restaurant),
    path("delete/<int:id>/", views.delete_restaurant),
    path("admin/restaurants/<int:id>/toggle-status/",views.toggle_restaurant_status),
    path("customer/restaurants/", views.customer_restaurant_list),
    path("customer/restaurants/<id>/", views.customer_restaurant_details),
    

    path("category/list/", views.category_list),
    path("category/details/<int:id>/", views.category_details),
    path("category/add/", views.category_add),
    path("category/update/<int:id>/", views.category_update),
    path("category/delete/<int:id>/", views.category_delete),

    path("category/menu/item/add/", views.menu_item_add),
    path("category/menu/item/update/<int:id>/", views.menu_item_update),
    path("category/menu/item/delete/<int:id>/", views.menu_item_delete),
    path("category/menu/item/list/", views.menu_list),
    path("category/menu/item/details/<int:id>/", views.menu_details),
    path("customer/menu-items/", views.customer_menu_list),
    path("customer/menu-items/<int:id>/", views.customer_menu_item_details),
]