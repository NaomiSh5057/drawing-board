/**
 * מחלקה עבור צורת מלבן/ריבוע
 */
import Shape from './Shape.js';
import eventBus from '../eventBus.js';

export default class Rectangle extends Shape {
    /**
     * יוצר מלבן/ריבוע עם מאפיינים התחלתיים
     * @param {Object} initialProps - מאפיינים התחלתיים (אופציונלי)
     */
    constructor(initialProps = {}) {
        super('rectangle', {
            x: 100,         // מיקום X של הפינה השמאלית עליונה
            y: 100,         // מיקום Y של הפינה השמאלית עליונה
            width: 100,     // רוחב המלבן
            height: 80,     // גובה המלבן
            rx: 0,          // רדיוס פינה אופקי (לפינות מעוגלות)
            ry: 0,          // רדיוס פינה אנכי (לפינות מעוגלות)
            ...initialProps
        });
    }

    /**
     * יצירת אלמנט מלבן ב-SVG
     * @param {SVGElement} parent - אלמנט האב שלתוכו יתווסף המלבן
     */
    create(parent) {
        this.element = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        this.element.dataset.shapeId = this.id;
        this.element.dataset.type = this.type;
        this.element.dataset.attributes = JSON.stringify(this.props);
        
        // עדכון מאפיינים ספציפיים למלבן
        this.updateSpecificAttributes();
        
        // הוספת מאפיינים משותפים לכל הצורות
        this.refresh();
        
        // הוספת אירועים
        this.element.addEventListener('click', (e) => {
            e.stopPropagation();
            eventBus.publish('shape:clicked', this);
        });
        
        // הפעלת גרירה
        this.enableDragging();
        
        // הוספה לאלמנט האב
        parent.appendChild(this.element);
        return this;
    }

    /**
     * עדכון מאפיינים ספציפיים למלבן
     */
    updateSpecificAttributes() {
        if (!this.element) return;
        
        this.element.setAttribute('x', this.props.x);
        this.element.setAttribute('y', this.props.y);
        this.element.setAttribute('width', this.props.width);
        this.element.setAttribute('height', this.props.height);
        this.element.setAttribute('rx', this.props.rx);
        this.element.setAttribute('ry', this.props.ry);
    }

    /**
     * יצירת נקודות שינוי גודל למלבן
     */
    createResizeHandles() {
        this.removeResizeHandles();
        
        const canvas = document.getElementById('drawing-canvas');
        
        // יצירת נקודת שליטה בפינה התחתונה ימנית
        const bottomRightHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bottomRightHandle.setAttribute('x', this.props.x + this.props.width);
        bottomRightHandle.setAttribute('y', this.props.y + this.props.height);
        bottomRightHandle.setAttribute('width', 10);
        bottomRightHandle.setAttribute('height', 10);
        bottomRightHandle.setAttribute('fill', '#ffffff');
        bottomRightHandle.setAttribute('stroke', '#000000');
        bottomRightHandle.setAttribute('transform', 'translate(-5, -5)');
        bottomRightHandle.classList.add('resize-handle');
        bottomRightHandle.dataset.shapeId = this.id;
        bottomRightHandle.dataset.position = 'bottom-right';
        
        // יצירת נקודת שליטה בפינה העליונה שמאלית
        const topLeftHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        topLeftHandle.setAttribute('x', this.props.x);
        topLeftHandle.setAttribute('y', this.props.y);
        topLeftHandle.setAttribute('width', 10);
        topLeftHandle.setAttribute('height', 10);
        topLeftHandle.setAttribute('fill', '#ffffff');
        topLeftHandle.setAttribute('stroke', '#000000');
        topLeftHandle.setAttribute('transform', 'translate(-5, -5)');
        topLeftHandle.classList.add('resize-handle');
        topLeftHandle.dataset.shapeId = this.id;
        topLeftHandle.dataset.position = 'top-left';
        
        canvas.appendChild(bottomRightHandle);
        canvas.appendChild(topLeftHandle);
        
        // הוספת אירועי גרירה לנקודות השליטה
        this.setupResizeHandleDrag(bottomRightHandle, 'bottom-right');
        this.setupResizeHandleDrag(topLeftHandle, 'top-left');
    }
    
    /**
     * הגדרת אירועי גרירה לנקודות השליטה
     * @param {SVGElement} handle - אלמנט נקודת השליטה
     * @param {string} position - מיקום הנקודה (bottom-right, top-left)
     */
    setupResizeHandleDrag(handle, position) {
        let startX, startY, startWidth, startHeight, startLeft, startTop;
        
        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            startX = e.clientX;
            startY = e.clientY;
            startWidth = this.props.width;
            startHeight = this.props.height;
            startLeft = this.props.x;
            startTop = this.props.y;
            
            const mousemove = (moveEvent) => {
                moveEvent.preventDefault();
                
                const dx = moveEvent.clientX - startX;
                const dy = moveEvent.clientY - startY;
                
                // חישוב המידות החדשות בהתאם למיקום נקודת השליטה
                if (position === 'bottom-right') {
                    this.updateProperties({
                        width: Math.max(10, startWidth + dx),
                        height: Math.max(10, startHeight + dy)
                    });
                } else if (position === 'top-left') {
                    const newWidth = Math.max(10, startWidth - dx);
                    const newHeight = Math.max(10, startHeight - dy);
                    const newX = startLeft + (startWidth - newWidth);
                    const newY = startTop + (startHeight - newHeight);
                    
                    this.updateProperties({
                        x: newX,
                        y: newY,
                        width: newWidth,
                        height: newHeight
                    });
                }
                
                // עדכון מיקום נקודות השליטה
                this.createResizeHandles();
            };
            
            const mouseup = () => {
                window.removeEventListener('mousemove', mousemove);
                window.removeEventListener('mouseup', mouseup);
            };
            
            window.addEventListener('mousemove', mousemove);
            window.addEventListener('mouseup', mouseup);
        });
    }

    /**
     * עדכון מיקום המלבן בזמן גרירה
     * @param {number} dx - שינוי במיקום X
     * @param {number} dy - שינוי במיקום Y
     */
    updatePosition(dx, dy) {
        this.updateProperties({
            x: this.props.x + dx,
            y: this.props.y + dy
        });
        
        // עדכון מיקום נקודות השליטה אם הצורה נבחרה
        if (this.selected) {
            this.createResizeHandles();
        }
    }
}