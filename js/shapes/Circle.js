/**
 * מחלקה עבור צורת עיגול
 */
import Shape from './Shape.js';
import eventBus from '../eventBus.js';

export default class Circle extends Shape {
    /**
     * יוצר עיגול עם מאפיינים התחלתיים
     * @param {Object} initialProps - מאפיינים התחלתיים (אופציונלי)
     */
    constructor(initialProps = {}) {
        super('circle', {
            cx: 150,     // מיקום X של מרכז העיגול
            cy: 150,     // מיקום Y של מרכז העיגול
            r: 50,       // רדיוס העיגול
            ...initialProps
        });
    }

    /**
     * יצירת אלמנט עיגול ב-SVG
     * @param {SVGElement} parent - אלמנט האב שלתוכו יתווסף העיגול
     */
    create(parent) {
        this.element = document.createElementNS('http://www.w3.org/2000/svg', this.type);
        this.element.dataset.shapeId = this.id;
        this.element.dataset.type = this.type;
        this.element.dataset.attributes = JSON.stringify(this.props);

        //this.element.dataset.attributes = JSON.stringify(this.getAttributes());
        //this.element.dataset.styles = JSON.stringify(this.getStyles());

        // עדכון מאפיינים ספציפיים לעיגול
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
     * עדכון מאפיינים ספציפיים לעיגול
     */
    updateSpecificAttributes() {
        if (!this.element) return;
        
        this.element.setAttribute('cx', this.props.cx);
        this.element.setAttribute('cy', this.props.cy);
        this.element.setAttribute('r', this.props.r);
    }

    /**
     * יצירת נקודות שינוי גודל לעיגול
     */
    createResizeHandles() {
        this.removeResizeHandles();
        
        const canvas = document.getElementById('drawing-canvas');
        
        // יצירת נקודת שליטה עליונה
        const topHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        topHandle.setAttribute('x', this.props.cx - 5);
        topHandle.setAttribute('y', this.props.cy - this.props.r - 10);
        topHandle.setAttribute('width', 10);
        topHandle.setAttribute('height', 10);
        topHandle.setAttribute('fill', '#ffffff');
        topHandle.setAttribute('stroke', '#000000');
        topHandle.classList.add('resize-handle');
        topHandle.dataset.shapeId = this.id;
        topHandle.dataset.position = 'top';
        
        // יצירת נקודת שליטה ימנית
        const rightHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rightHandle.setAttribute('x', this.props.cx + this.props.r);
        rightHandle.setAttribute('y', this.props.cy - 5);
        rightHandle.setAttribute('width', 10);
        rightHandle.setAttribute('height', 10);
        rightHandle.setAttribute('fill', '#ffffff');
        rightHandle.setAttribute('stroke', '#000000');
        rightHandle.classList.add('resize-handle');
        rightHandle.dataset.shapeId = this.id;
        rightHandle.dataset.position = 'right';
        
        canvas.appendChild(topHandle);
        canvas.appendChild(rightHandle);
        
        // הוספת אירועי גרירה לנקודות השליטה
        this.setupResizeHandleDrag(topHandle, 'top');
        this.setupResizeHandleDrag(rightHandle, 'right');
    }
    
    /**
     * הגדרת אירועי גרירה לנקודות השליטה
     * @param {SVGElement} handle - אלמנט נקודת השליטה
     * @param {string} position - מיקום הנקודה (top, right)
     */
    setupResizeHandleDrag(handle, position) {
        let startX, startY, startRadius;
        
        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            startX = e.clientX;
            startY = e.clientY;
            startRadius = this.props.r;
            
            const mousemove = (moveEvent) => {
                moveEvent.preventDefault();
                
                // חישוב השינוי בגודל בהתאם למיקום נקודת השליטה
                if (position === 'top') {
                    const dy = moveEvent.clientY - startY;
                    this.updateProperties({ r: Math.max(10, startRadius - dy) });
                } else if (position === 'right') {
                    const dx = moveEvent.clientX - startX;
                    this.updateProperties({ r: Math.max(10, startRadius + dx) });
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
     * עדכון מיקום העיגול בזמן גרירה
     * @param {number} dx - שינוי במיקום X
     * @param {number} dy - שינוי במיקום Y
     */
    updatePosition(dx, dy) {
        this.updateProperties({
            cx: this.props.cx + dx,
            cy: this.props.cy + dy
        });
        
        // עדכון מיקום נקודות השליטה אם הצורה נבחרה
        if (this.selected) {
            this.createResizeHandles();
        }
    }
}