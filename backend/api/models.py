from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=100)
    def __str__(self): return self.name

class Product(models.Model):
    name = models.CharField(max_length=200)
    sku = models.CharField(max_length=50, unique=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='products')
    stock = models.FloatField(default=0)
    base_unit = models.CharField(max_length=20) # e.g. 'kg'
    sec_unit = models.CharField(max_length=20)  # e.g. 'bag'
    price_base = models.DecimalField(max_digits=10, decimal_places=2)
    price_sec = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self): return self.name

class Shop(models.Model):
    name = models.CharField(max_length=200)
    owner = models.CharField(max_length=100)
    address = models.TextField()
    gst = models.CharField(max_length=20, blank=True)
    route = models.CharField(max_length=50)

    def __str__(self): return self.name

class Order(models.Model):
    STATUS_CHOICES = [('PENDING', 'Pending'), ('APPROVED', 'Approved')]
    shop = models.ForeignKey(Shop, on_delete=models.CASCADE)
    date = models.DateField(auto_now_add=True)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')

class OrderItem(models.Model):
    order = models.ForeignKey(Order, related_name='items', on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    qty = models.FloatField()
    unit = models.CharField(max_length=20)
    price = models.DecimalField(max_digits=10, decimal_places=2)