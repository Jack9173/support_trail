import razorpay
from django.conf import settings
from rest_framework import status, viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Ticket
from .serializers import TicketSerializer
from .llm_service import classify_ticket_with_llm, generate_rag_resolution, admin_chat_with_data

class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all().order_by('-created_at')
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated]

# --- AI Integration Views ---
class ClassifyTicketView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        description = request.data.get('description', '')
        classification = classify_ticket_with_llm(description)
        return Response(classification, status=status.HTTP_200_OK)

class GenerateResolutionView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        draft = generate_rag_resolution(request.data.get('description', ''))
        return Response({"draft": draft}, status=status.HTTP_200_OK)

class AdminDataChatView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        answer = admin_chat_with_data(request.data.get('query', ''))
        return Response({"answer": answer}, status=status.HTTP_200_OK)

# --- Razorpay Integration Views ---
client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        amount = 49900 # ₹499
        try:
            order = client.order.create({"amount": amount, "currency": "INR", "payment_capture": "1"})
            return Response({
                "order_id": order['id'], 
                "amount": amount, 
                "currency": "INR", 
                "razorpay_key": settings.RAZORPAY_KEY_ID
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class VerifyPaymentView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        try:
            client.utility.verify_payment_signature({
                'razorpay_order_id': request.data.get('razorpay_order_id'),
                'razorpay_payment_id': request.data.get('razorpay_payment_id'),
                'razorpay_signature': request.data.get('razorpay_signature')
            })
            return Response({"message": "Payment verified! Pro Tier Unlocked."}, status=status.HTTP_200_OK)
        except razorpay.errors.SignatureVerificationError:
            return Response({"error": "Invalid Signature"}, status=status.HTTP_400_BAD_REQUEST)