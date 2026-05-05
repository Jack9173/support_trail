from django.contrib import admin
from .models import Ticket

@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'priority', 'status', 'is_escalated', 'created_at')
    list_filter = ('status', 'priority', 'category', 'is_escalated')
    search_fields = ('title', 'description')
    readonly_fields = ('created_at',)