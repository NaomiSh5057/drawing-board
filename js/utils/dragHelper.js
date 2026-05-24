/**
 * dragHelper.js - מודול עזר לניהול גרירת צורות
 * מספק פונקציות לאפשר גרירה ושחרור של צורות על הקנבס
 */

/**
 * מאפשר גרירה של צורה
 * @param {SVGElement} element - אלמנט ה-SVG של הצורה
 * @param {Shape} shapeInstance - מופע של מחלקת Shape
 */
export function enableDragging(element, shapeInstance) {
    let isDragging = false;
    let startX, startY;
    
    // טיפול באירוע לחיצה על הצורה
    element.addEventListener('mousedown', (e) => {
        // מונע התנגשות עם אירועים אחרים
        e.stopPropagation();
        
        // נקודת ההתחלה של הגרירה
        startX = e.clientX;
        startY = e.clientY;
        isDragging = true;
        
        // הוספת מחלקת CSS לציון מצב גרירה
        element.classList.add('dragging');
    });
    
    // טיפול באירוע הזזת העכבר (גרירה)
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        // חישוב ההפרש בין נקודת ההתחלה למיקום הנוכחי
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        
        // עדכון מיקום הצורה
        shapeInstance.updatePosition(dx, dy);
        
        // עדכון נקודת ההתחלה לגרירה המשכית
        startX = e.clientX;
        startY = e.clientY;
    });
    
    // טיפול באירוע שחרור לחיצת העכבר
    window.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            element.classList.remove('dragging');
        }
    });
    
    // טיפול באירוע יציאת העכבר מהמסך
    window.addEventListener('mouseleave', () => {
        if (isDragging) {
            isDragging = false;
            element.classList.remove('dragging');
        }
    });
}

/**
 * מנטרל יכולת גרירה של צורה
 * @param {SVGElement} element - אלמנט ה-SVG של הצורה
 */
export function disableDragging(element) {
    // הסרת כל מאזיני האירועים - נדרש רק אם יש צורך לבטל גרירה באופן ספציפי
    const clone = element.cloneNode(true);
    element.parentNode.replaceChild(clone, element);
}