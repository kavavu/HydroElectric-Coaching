/**
 * HydroElite Coaching - WhatsApp Engine (Frontend)
 * Hardcoded production logic for 100% stability
 * Coach WhatsApp: 0718352708
 * 
 * This module generates WhatsApp click-to-chat links with pre-filled messages
 * for bookings, purchases, and gala inquiries.
 */

// ============================================
// PRODUCTION CONFIGURATION
// ============================================

/**
 * Coach's WhatsApp number in international format
 * Kenya: 2547XX XXX XXX (no + or 0 prefix)
 */
const COACH_WHATSAPP_NUMBER = '254718352708';

/**
 * Base WhatsApp API URL
 */
const WHATSAPP_API_BASE = 'https://wa.me';

// ============================================
// MESSAGE TEMPLATES
// ============================================

/**
 * Generate a WhatsApp booking message for swimming sessions
 * @param {Object} item - Session object
 * @returns {string} Formatted message
 */
const generateSessionMessage = (item) => {
  const { name, level, price, schedule, duration_minutes } = item;
  
  let message = `🌊 Hello HydroElite Coaching!\n\n`;
  message += `I'm interested in booking the following swimming session:\n\n`;
  message += `📋 Session: ${name}\n`;
  message += `🏊 Level: ${level}\n`;
  if (schedule) message += `📅 Schedule: ${schedule}\n`;
  if (duration_minutes) message += `⏱️ Duration: ${duration_minutes} minutes\n`;
  message += `💰 Price: KSh ${Number(price).toLocaleString()}\n\n`;
  message += `Please confirm availability. Thank you! 🏊‍♂️`;
  
  return message;
};

/**
 * Generate a WhatsApp purchase message for shop products
 * @param {Object} item - Product object
 * @returns {string} Formatted message
 */
const generateShopMessage = (item) => {
  const { name, price, category } = item;
  
  let message = `🌊 Hello HydroElite Coaching!\n\n`;
  message += `I'd like to purchase the following item:\n\n`;
  message += `🛒 Product: ${name}\n`;
  if (category) message += `🏷️ Category: ${category}\n`;
  message += `💰 Price: KSh ${Number(price).toLocaleString()}\n\n`;
  message += `Is this available? I'd like to arrange pickup/delivery. Thank you! 🏊‍♂️`;
  
  return message;
};

/**
 * Generate a WhatsApp inquiry message for galas/events
 * @param {Object} item - Gala object
 * @returns {string} Formatted message
 */
const generateGalaMessage = (item) => {
  const { name, date, time, venue, entry_fee } = item;
  
  let message = `🌊 Hello HydroElite Coaching!\n\n`;
  message += `I'm inquiring about the following event:\n\n`;
  message += `🏆 Event: ${name}\n`;
  if (date) {
    const formattedDate = new Date(date).toLocaleDateString('en-KE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    message += `📅 Date: ${formattedDate}\n`;
  }
  if (time) message += `⏰ Time: ${time}\n`;
  if (venue) message += `📍 Venue: ${venue}\n`;
  if (entry_fee > 0) message += `💵 Entry Fee: KSh ${Number(entry_fee).toLocaleString()}\n`;
  
  message += `\nPlease send me more details about registration. Thank you! 🏊‍♂️`;
  
  return message;
};

/**
 * Generate a custom inquiry message
 * @param {string} subject - Subject of inquiry
 * @param {string} details - Additional details
 * @returns {string} Formatted message
 */
const generateCustomMessage = (subject, details = '') => {
  let message = `🌊 Hello HydroElite Coaching!\n\n`;
  message += `Subject: ${subject}\n`;
  if (details) message += `\nDetails: ${details}\n`;
  message += `\nLooking forward to your response. Thank you! 🏊‍♂️`;
  
  return message;
};

// ============================================
// PUBLIC API
// ============================================

/**
 * Generate a WhatsApp click-to-chat link
 * 
 * @param {string} type - Type of inquiry: 'session' | 'product' | 'gala' | 'custom'
 * @param {Object|string} item - Item object or custom subject string
 * @param {Object} options - Additional options
 * @returns {string} Complete WhatsApp URL
 * 
 * @example
 * // For a session booking
 * generateWhatsAppLink('session', { name: 'Kids Beginner', level: 'Beginner', price: 2500 })
 * 
 * @example
 * // For a product purchase
 * generateWhatsAppLink('product', { name: 'Speedo Goggles', price: 1500, category: 'Goggles' })
 * 
 * @example
 * // For a gala inquiry
 * generateWhatsAppLink('gala', { name: 'Summer Gala', date: '2024-12-15', venue: 'Kasarani Pool' })
 */
export const generateWhatsAppLink = (type, item, options = {}) => {
  // Validate inputs
  if (!type || !item) {
    console.warn('[WhatsAppEngine] Missing required parameters');
    return '#';
  }
  
  let message = '';
  
  try {
    switch (type) {
      case 'session':
        if (typeof item !== 'object') {
          throw new Error('Session requires an object with name, level, and price');
        }
        message = generateSessionMessage(item);
        break;
        
      case 'product':
        if (typeof item !== 'object') {
          throw new Error('Product requires an object with name and price');
        }
        message = generateShopMessage(item);
        break;
        
      case 'gala':
        if (typeof item !== 'object') {
          throw new Error('Gala requires an object with name and date');
        }
        message = generateGalaMessage(item);
        break;
        
      case 'custom':
        if (typeof item !== 'string') {
          throw new Error('Custom inquiry requires a subject string');
        }
        message = generateCustomMessage(item, options.details);
        break;
        
      default:
        throw new Error(`Unknown type: ${type}. Use 'session', 'product', 'gala', or 'custom'`);
    }
    
    // URL encode the message
    const encodedMessage = encodeURIComponent(message);
    
    // Generate and return the complete WhatsApp link
    return `${WHATSAPP_API_BASE}/${COACH_WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
  } catch (error) {
    console.error('[WhatsAppEngine] Error generating link:', error.message);
    return '#';
  }
};

/**
 * Open WhatsApp in a new window/tab
 * @param {string} url - WhatsApp URL to open
 */
export const openWhatsApp = (url) => {
  if (url && url !== '#') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

/**
 * Pre-configured WhatsApp action creators for common use cases
 */
export const whatsappActions = {
  /**
   * Book a swimming session
   */
  bookSession: (session) => {
    const link = generateWhatsAppLink('session', session);
    openWhatsApp(link);
  },
  
  /**
   * Purchase a product
   */
  purchaseProduct: (product) => {
    const link = generateWhatsAppLink('product', product);
    openWhatsApp(link);
  },
  
  /**
   * Inquire about a gala
   */
  inquireGala: (gala) => {
    const link = generateWhatsAppLink('gala', gala);
    openWhatsApp(link);
  },
  
  /**
   * Send a custom inquiry
   */
  customInquiry: (subject, details) => {
    const link = generateWhatsAppLink('custom', subject, { details });
    openWhatsApp(link);
  }
};

export default {
  generateWhatsAppLink,
  openWhatsApp,
  whatsappActions,
  COACH_WHATSAPP_NUMBER
};
