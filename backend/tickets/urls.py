from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TicketViewSet, 
    CreateOrderView, 
    VerifyPaymentView,
    ClassifyTicketView,
    GenerateResolutionView,
    AdminDataChatView
)

router = DefaultRouter()
# Empty string maps this directly to /api/tickets/ instead of /api/tickets/tickets/
router.register(r'', TicketViewSet, basename='ticket')

urlpatterns = [
    # AI Endpoints
    path('classify/', ClassifyTicketView.as_view(), name='classify_ticket'),
    path('draft-resolution/', GenerateResolutionView.as_view(), name='draft_resolution'),
    path('data-chat/', AdminDataChatView.as_view(), name='data_chat'),
    
    # Razorpay Endpoints
    path('payments/create-order/', CreateOrderView.as_view(), name='create_order'),
    path('payments/verify/', VerifyPaymentView.as_view(), name='verify_payment'),
    
    # Standard CRUD router (Keep this at the bottom so it doesn't accidentally catch the custom URLs)
    path('', include(router.urls)),
]