from rest_framework import viewsets
from .models import Category, Product, Shop, Order
from .serializers import CategorySerializer, ProductSerializer, ShopSerializer, OrderSerializer
from rest_framework.decorators import api_view, permission_classes # Import this
from rest_framework.permissions import AllowAny # Import this
from rest_framework.response import Response # Import this
from django.contrib.auth import authenticate # Import this
from django.http import HttpResponse
from django.template.loader import get_template
from xhtml2pdf import pisa
from .models import Order, OrderItem


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer


class ShopViewSet(viewsets.ModelViewSet):
    queryset = Shop.objects.all()
    serializer_class = ShopSerializer


class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all().order_by('-date')
    serializer_class = OrderSerializer

    def get_queryset(self):
        queryset = Order.objects.all().order_by('-date')
        shop_id = self.request.query_params.get('shop_id')
        if shop_id:
            queryset = queryset.filter(shop_id=shop_id)
        return queryset


@api_view(['POST'])
@permission_classes([AllowAny])
def login_api(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(username=username, password=password)

    if user is not None:
        # Determine Role
        role = 'admin' if user.is_superuser else 'staff'
        return Response({
            'status': 'success',
            'role': role,
            'username': user.username
        })
    else:
        return Response({'status': 'error', 'message': 'Invalid credentials'}, status=401)


def generate_pdf(request, order_id):
    try:
        order = Order.objects.get(id=order_id)
        items = OrderItem.objects.filter(order=order)

        formatted_items = []
        for item in items:
            # --- FIX: Convert Decimal to Float for calculation ---
            qty = float(item.qty)
            price = float(item.price)
            amount = qty * price

            formatted_items.append({
                'product': item.product,
                'qty': qty,
                'unit': item.unit,
                'price': f"{price:.2f}",  # Format as string
                'amount': f"{amount:.2f}"  # Format as string
            })

        context = {'order': order, 'items': formatted_items}
        template_path = 'invoice.html'
        template = get_template(template_path)
        html = template.render(context)

        response = HttpResponse(content_type='application/pdf')
        response['Content-Disposition'] = f'inline; filename="invoice_{order_id}.pdf"'

        pisa_status = pisa.CreatePDF(html, dest=response)

        if pisa_status.err:
            return HttpResponse('PDF Error', status=500)
        return response
    except Order.DoesNotExist:
        return HttpResponse("Order not found", status=404)