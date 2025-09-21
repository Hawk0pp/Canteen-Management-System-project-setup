# from django.urls import path
# from . import views

# urlpatterns = [
#     path('login/', views.login_view, name="login"),
#     path('register/', views.register_view, name="register"),
#     path("dashboard/", views.dashboard, name="dashboard"),  # new
# ]

from django.urls import path
from . import views
from django.contrib.auth import views as auth_views
# In accounts/urls.py

from django.urls import path
from . import views
# You might not need auth_views anymore for the login URL
from django.contrib.auth import views as auth_views 

urlpatterns = [
    path("register/", views.register_view, name="register"),
    # This is the corrected line that points to YOUR view function
    path("login/", views.login_view, name="login"), 
    path("logout/", auth_views.LogoutView.as_view(next_page="/"), name="logout"),
    path("dashboard/", views.dashboard, name="dashboard"),
    path('menu/', views.add_menu_item_view, name='menu'),
    path('orders/', views.orders_view, name='orders'),
    path('itemlist/', views.itemlist_view, name='itemlist'),
    path('manage-menu/', views.manage_menu_view, name='manage_menu'),
    path('edit-item/<int:item_id>/', views.edit_menu_item_view, name='edit_menu_item'),
    path('delete-item/<int:item_id>/', views.delete_menu_item_view, name='delete_menu_item'),
    path('toggle-availability/<int:item_id>/', views.toggle_availability_view, name='toggle_availability'),
    path('place-order/', views.place_order_view, name='place_order'),
    path('order-status/<uuid:token>/', views.order_status_view, name='order_status'),
    path('check-order-status/<uuid:token>/', views.check_order_status_view, name='check_order_status'),
    path('update-order-status/<int:order_id>/<str:new_status>/', views.update_order_status_view, name='update_order_status'),
    # In accounts/urls.py
    path('delete-order/<int:order_id>/', views.delete_order_view, name='delete_order'),
    
]


from django.shortcuts import render
from django.contrib.auth.decorators import login_required

@login_required
def dashboard_view(request):
    return render(request, "accounts/index.html")
from django.urls import path
from . import views

