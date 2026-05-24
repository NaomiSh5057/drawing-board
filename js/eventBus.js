/**
 * מערכת ניהול אירועים מרכזית (EventBus)
 * מאפשרת תקשורת בין רכיבים שונים באפליקציה באמצעות מודל Publish-Subscribe
 */
class EventBus {
  constructor() {
      // מילון אירועים והמאזינים שלהם
      this.listeners = {};
  }

  /**
   * רישום מאזין לאירוע מסוים
   * @param {string} event - שם האירוע
   * @param {Function} callback - פונקציית Callback שתופעל כאשר האירוע מתרחש
   */
  subscribe(event, callback) {
      if (!this.listeners[event]) {
          this.listeners[event] = [];
      }
      this.listeners[event].push(callback);
  }

  /**
   * הסרת מאזין מאירוע
   * @param {string} event - שם האירוע
   * @param {Function} callback - פונקציית Callback להסרה
   */
  unsubscribe(event, callback) {
      if (!this.listeners[event]) return;
      this.listeners[event] = this.listeners[event]
          .filter(listener => listener !== callback);
  }

  /**
   * פרסום אירוע והפעלת כל המאזינים הרשומים
   * @param {string} event - שם האירוע
   * @param {any} data - מידע שיועבר למאזינים
   */
  publish(event, data) {
      if (!this.listeners[event]) return;
      this.listeners[event].forEach(callback => {
          callback(data);
      });
  }
}

// יצירת מופע יחיד של EventBus לשימוש בכל האפליקציה (Singleton pattern)
const eventBus = new EventBus();

export default eventBus;