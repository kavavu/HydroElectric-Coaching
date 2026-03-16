"""
WhatsApp Engine Helper for HydroElite Coaching
Generates pre-filled WhatsApp links for booking and purchasing
"""
import urllib.parse
from typing import Optional


class WhatsAppEngine:
    """
    Helper class to generate pre-filled WhatsApp message links.
    Uses WhatsApp's click-to-chat API: https://wa.me/<number>?text=<message>
    """
    
    def __init__(self, coach_number: str):
        """
        Initialize with the coach's WhatsApp number.
        
        Args:
            coach_number: WhatsApp number in international format (e.g., "254712345678")
                         Kenya format: 2547XX XXX XXX (no + or 0 prefix)
        """
        # Remove any + or spaces from the number
        self.coach_number = coach_number.replace("+", "").replace(" ", "")
    
    def _encode_message(self, message: str) -> str:
        """URL encode the message for WhatsApp link."""
        return urllib.parse.quote(message)
    
    def generate_booking_link(
        self,
        session_name: str,
        session_level: str,
        session_price: float,
        customer_name: Optional[str] = None,
        customer_phone: Optional[str] = None
    ) -> str:
        """
        Generate a WhatsApp booking link for a swimming session.
        
        Args:
            session_name: Name of the swimming session/class
            session_level: Level (Beginner, Intermediate, Advanced, etc.)
            session_price: Price in KES
            customer_name: Optional customer name
            customer_phone: Optional customer phone
            
        Returns:
            WhatsApp click-to-chat URL
        """
        message = f"🌊 Hello HydroElite Coaching!\n\n"
        message += f"I'm interested in booking a swimming session:\n"
        message += f"📋 Session: {session_name}\n"
        message += f"🏊 Level: {session_level}\n"
        message += f"💰 Price: KES {session_price:,.0f}\n\n"
        
        if customer_name:
            message += f"My Name: {customer_name}\n"
        if customer_phone:
            message += f"My Phone: {customer_phone}\n"
            
        message += "\nPlease confirm availability. Thank you! 🏊‍♂️"
        
        encoded_message = self._encode_message(message)
        return f"https://wa.me/{self.coach_number}?text={encoded_message}"
    
    def generate_purchase_link(
        self,
        product_name: str,
        product_price: float,
        quantity: int = 1,
        customer_name: Optional[str] = None,
        customer_phone: Optional[str] = None
    ) -> str:
        """
        Generate a WhatsApp purchase link for swim gear.
        
        Args:
            product_name: Name of the product
            product_price: Price in KES
            quantity: Quantity to purchase (default 1)
            customer_name: Optional customer name
            customer_phone: Optional customer phone
            
        Returns:
            WhatsApp click-to-chat URL
        """
        total = product_price * quantity
        
        message = f"🌊 Hello HydroElite Coaching!\n\n"
        message += f"I'd like to purchase swim gear:\n"
        message += f"🛒 Product: {product_name}\n"
        message += f"💰 Unit Price: KES {product_price:,.0f}\n"
        message += f"📦 Quantity: {quantity}\n"
        message += f"💵 Total: KES {total:,.0f}\n\n"
        
        if customer_name:
            message += f"My Name: {customer_name}\n"
        if customer_phone:
            message += f"My Phone: {customer_phone}\n"
            
        message += "\nIs this available? I'd like to arrange pickup/delivery. Thank you! 🏊‍♂️"
        
        encoded_message = self._encode_message(message)
        return f"https://wa.me/{self.coach_number}?text={encoded_message}"
    
    def generate_gala_inquiry_link(
        self,
        gala_name: str,
        gala_date: str,
        customer_name: Optional[str] = None,
        customer_phone: Optional[str] = None
    ) -> str:
        """
        Generate a WhatsApp inquiry link for a swimming gala/competition.
        
        Args:
            gala_name: Name of the gala/event
            gala_date: Date of the event
            customer_name: Optional customer name
            customer_phone: Optional customer phone
            
        Returns:
            WhatsApp click-to-chat URL
        """
        message = f"🌊 Hello HydroElite Coaching!\n\n"
        message += f"I'm interested in the upcoming swimming gala:\n"
        message += f"🏆 Event: {gala_name}\n"
        message += f"📅 Date: {gala_date}\n\n"
        message += "Please send me more details about:\n"
        message += "- Registration requirements\n"
        message += "- Entry fees\n"
        message += "- Events/categories available\n"
        message += "- What to bring\n\n"
        
        if customer_name:
            message += f"My Name: {customer_name}\n"
        if customer_phone:
            message += f"My Phone: {customer_phone}\n"
            
        message += "\nThank you! 🏊‍♂️"
        
        encoded_message = self._encode_message(message)
        return f"https://wa.me/{self.coach_number}?text={encoded_message}"
    
    def generate_custom_inquiry_link(
        self,
        subject: str,
        message_body: str,
        customer_name: Optional[str] = None,
        customer_phone: Optional[str] = None
    ) -> str:
        """
        Generate a custom WhatsApp inquiry link.
        
        Args:
            subject: Subject of the inquiry
            message_body: Main message content
            customer_name: Optional customer name
            customer_phone: Optional customer phone
            
        Returns:
            WhatsApp click-to-chat URL
        """
        message = f"🌊 Hello HydroElite Coaching!\n\n"
        message += f"Subject: {subject}\n\n"
        message += f"{message_body}\n\n"
        
        if customer_name:
            message += f"My Name: {customer_name}\n"
        if customer_phone:
            message += f"My Phone: {customer_phone}\n"
            
        message += "\nLooking forward to your response. Thank you! 🏊‍♂️"
        
        encoded_message = self._encode_message(message)
        return f"https://wa.me/{self.coach_number}?text={encoded_message}"
