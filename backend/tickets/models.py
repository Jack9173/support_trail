from django.db import models
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

# Initialize globally so it doesn't cause RAM spikes on every single request
sentiment_agent = SentimentIntensityAnalyzer()

class Ticket(models.Model):
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=50)
    priority = models.CharField(max_length=50)
    status = models.CharField(max_length=50, default='open')
    created_at = models.DateTimeField(auto_now_add=True)
    
    # NLP Escalation Flag
    is_escalated = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        # Only run the NLP analysis when the ticket is brand new
        if not self.pk: 
            sentiment_dict = sentiment_agent.polarity_scores(self.description)
            
            # If the user is furious (highly negative)
            if sentiment_dict['compound'] <= -0.6:
                self.priority = 'critical'
                self.is_escalated = True
                
            # Fallback keyword check for legal/churn risks
            danger_keywords = ['sue', 'lawyer', 'cancel', 'refund', 'scam']
            if any(word in self.description.lower() for word in danger_keywords):
                self.priority = 'critical'
                self.is_escalated = True

        super().save(*args, **kwargs)