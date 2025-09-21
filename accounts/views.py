from django.shortcuts import render, redirect
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.serializers import serialize
import json

# Import your models and forms
from .models import MenuItem
from .forms import MenuItemForm

# --- User Authentication Views ---

def register_view(request):
    if request.method == "POST":
        form = UserCreationForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, "Account created successfully! You can now log in.")
            return redirect("login")
    else:
        form = UserCreationForm()
    return render(request, "accounts/register.html", {"form": form})

def login_view(request):
    if request.method == "POST":
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            login(request, user)
            return redirect("dashboard")
        else:
            messages.error(request, "Invalid username or password.")
            return redirect("login")
    else:
        form = AuthenticationForm()
    return render(request, "accounts/login.html", {"form": form})

def logout_view(request):
    logout(request)
    return redirect('home') # Redirect to the main home page after logout

# --- Admin Dashboard Views ---

@login_required
def dashboard(request):
    return render(request, "accounts/dashboard.html")

@login_required
def add_menu_item_view(request):
    if request.method == 'POST':
        form = MenuItemForm(request.POST, request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, f"'{form.cleaned_data['name']}' has been added to the menu!")
            return redirect('manage_menu')
    else:
        form = MenuItemForm()
    context = {'form': form}
    return render(request, 'accounts/menu.html', context)

@login_required
def manage_menu_view(request):
    items = MenuItem.objects.all().order_by('name') # Order items alphabetically
    context = {'menu_items': items}
    return render(request, 'accounts/manage_menu.html', context)

# In accounts/views.py

@login_required
def orders_view(request):
    # Fetch all orders and prefetch the related items to avoid extra database queries
    all_orders = Order.objects.prefetch_related('items__menu_item').order_by('-created_at')
    
    context = {
        'orders': all_orders
    }
    return render(request, 'accounts/orders.html', context)

# --- Customer-Facing Views ---

# In accounts/views.py

def itemlist_view(request):
    # Get all available items and convert them into a list of dictionaries
    items = list(MenuItem.objects.filter(is_available=True).values(
        'id', 'name', 'price', 'image'
    ))
    
    context = {
        'menu_items': items 
    }
    return render(request, 'accounts/itemlist.html', context)

# In accounts/views.py
from django.shortcuts import render, redirect, get_object_or_404
# ... other imports

# View for EDITING an existing item
@login_required
def edit_menu_item_view(request, item_id):
    item = get_object_or_404(MenuItem, id=item_id)
    if request.method == 'POST':
        form = MenuItemForm(request.POST, request.FILES, instance=item)
        if form.is_valid():
            form.save()
            messages.success(request, f"'{item.name}' has been updated successfully!")
            return redirect('manage_menu')
    else:
        form = MenuItemForm(instance=item)
    
    context = {'form': form, 'item': item}
    # We can reuse the 'menu.html' template for editing
    return render(request, 'accounts/menu.html', context)

# View for DELETING an item
@login_required
def delete_menu_item_view(request, item_id):
    item = get_object_or_404(MenuItem, id=item_id)
    if request.method == 'POST':
        item_name = item.name
        item.delete()
        messages.success(request, f"'{item_name}' has been deleted successfully.")
        return redirect('manage_menu')
    # For a GET request, you might want a confirmation page, but for now we'll just redirect
    return redirect('manage_menu')

# View for TOGGLING availability
@login_required
def toggle_availability_view(request, item_id):
    item = get_object_or_404(MenuItem, id=item_id)
    # Flip the boolean value
    item.is_available = not item.is_available
    item.save()
    messages.success(request, f"Availability for '{item.name}' has been updated.")
    return redirect('manage_menu')


# In accounts/views.py
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from .models import Order, OrderItem, MenuItem # Make sure all are imported

@csrf_exempt # Use this for now to simplify API calls.
@login_required
def place_order_view(request):
    if request.method == 'POST':
        # Load the cart data sent from the JavaScript
        data = json.loads(request.body)
        cart_items = data.get('cart', [])
        total_bill = data.get('total', 0)

        if not cart_items:
            return JsonResponse({'error': 'Cart is empty'}, status=400)

        # Create the main Order object
        order = Order.objects.create(
            user=request.user,
            total_bill=total_bill
        )

        # Create an OrderItem for each item in the cart
        for item_data in cart_items:
            menu_item = MenuItem.objects.get(id=item_data['id'])
            OrderItem.objects.create(
                order=order,
                menu_item=menu_item,
                quantity=item_data['quantity'],
                price=menu_item.price
            )
        
        # Return the new order's token so the user can be redirected to the tracking page
        return JsonResponse({'success': True, 'token': order.token})

    return JsonResponse({'error': 'Invalid request method'}, status=400)

# In accounts/views.py
from django.shortcuts import render, get_object_or_404
# ... other imports

@login_required
def order_status_view(request, token):
    # Find the specific order using the token, or show a 404 error if not found
    order = get_object_or_404(Order, token=token, user=request.user)
    
    context = {
        'order': order
    }
    return render(request, 'accounts/order_status.html', context)

# In accounts/views.py
from django.http import JsonResponse

@login_required
def check_order_status_view(request, token):
    order = get_object_or_404(Order, token=token, user=request.user)
    return JsonResponse({'status': order.status})

# In accounts/views.py

# In accounts/views.py
from django.http import JsonResponse # Make sure this is imported

# In accounts/views.py

# In accounts/views.py
from django.http import JsonResponse # Make sure this is imported

@login_required
def update_order_status_view(request, order_id, new_status):
    # This now correctly handles the POST request from the JavaScript
    if request.method == 'POST':
        order = get_object_or_404(Order, id=order_id)
        
        valid_statuses = [choice[0] for choice in Order.STATUS_CHOICES]
        if new_status in valid_statuses:
            order.status = new_status
            order.save()
            return JsonResponse({'success': True})
        else:
            return JsonResponse({'success': False, 'error': 'Invalid status'}, status=400)
            
    return JsonResponse({'success': False, 'error': 'Invalid request method'}, status=400)

# In accounts/views.py
from django.http import JsonResponse # Make sure this is imported

# In accounts/views.py

@login_required
def delete_order_view(request, order_id):
    # Ensure the request is a POST request for security
    if request.method == 'POST':
        order = get_object_or_404(Order, id=order_id)
        order_token_short = str(order.token)[:8]
        order.delete()
        messages.success(request, f"Order with token {order_token_short}... has been deleted.")
    return redirect('orders')