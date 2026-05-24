/**
 * מחלקה עבור צורת אליפסה
 * מורשת מ־Shape ומממשת את הלוגיקה הייחודית לאליפסה.
 */
import Shape from './Shape.js';
import eventBus from '../eventBus.js';

export default class Ellipse extends Shape {
    /**
     * יוצר אליפסה עם מאפיינים התחלתיים
     * @param {Object} initialProps - מאפייני התחלתיים (אופציונלי)
     */
    constructor(initialProps = {}) {
        super('ellipse', {
            cx: 150,   // מיקום X של מרכז האליפסה
            cy: 150,   // מיקום Y של מרכז האליפסה
            rx: 60,    // רדיוס אופקי (חצי קו רוחב)
            ry: 40,    // רדיוס אנכי (חצי קו גובה)
            ...initialProps
        });
    }

    /**
     * יצירת אלמנט אליפסה ב-SVG והוספתו לאלמנט האב
     * @param {SVGElement} parent - אלמנט האב שאליו תתווסף האליפסה
     */
    create(parent) {
        // יצירת אלמנט SVG מסוג 'ellipse'
        this.element = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
        this.element.dataset.shapeId = this.id;
        this.element.dataset.type = this.type;
        this.element.dataset.attributes = JSON.stringify(this.props);
        
        // עדכון מאפיינים ספציפיים לאליפסה
        this.updateSpecificAttributes();

        // עדכון מאפיינים משותפים (כגון צבע מילוי, מסגרת וכו')
        this.refresh();

        // הוספת מאזין לאירוע לחיצה, לדיווח ל־EventBus
        this.element.addEventListener('click', (e) => {
            e.stopPropagation();
            eventBus.publish('shape:clicked', this);
        });

        // הפעלת תכונת גרירה
        this.enableDragging();

        // הוספת האלמנט לאזור הציור
        parent.appendChild(this.element);
        return this;
    }

    /**
     * עדכון מאפיינים ספציפיים לאליפסה (cx, cy, rx, ry)
     */
    updateSpecificAttributes() {
        if (!this.element) return;
        this.element.setAttribute('cx', this.props.cx);
        this.element.setAttribute('cy', this.props.cy);
        this.element.setAttribute('rx', this.props.rx);
        this.element.setAttribute('ry', this.props.ry);
    }

    /**
     * יצירת נקודות שינוי גודל לאליפסה (handle) לשינוי הרדיוסים
     */
    createResizeHandles() {
        // הסרת נקודות שינוי גודל קיימות
        this.removeResizeHandles();

        const canvas = document.getElementById('drawing-canvas');

        // יצירת נקודת שליטה ימנית לשינוי rx
        const rightHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rightHandle.setAttribute('x', parseFloat(this.props.cx) + parseFloat(this.props.rx));
        rightHandle.setAttribute('y', this.props.cy - 5);
        rightHandle.setAttribute('width', 10);
        rightHandle.setAttribute('height', 10);
        rightHandle.setAttribute('fill', '#ffffff');
        rightHandle.setAttribute('stroke', '#000000');
        rightHandle.classList.add('resize-handle');
        rightHandle.dataset.shapeId = this.id;
        rightHandle.dataset.position = 'right';

        // יצירת נקודת שליטה תחתונה לשינוי ry
        const bottomHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bottomHandle.setAttribute('x', this.props.cx - 5);
        bottomHandle.setAttribute('y', parseFloat(this.props.cy) + parseFloat(this.props.ry));
        bottomHandle.setAttribute('width', 10);
        bottomHandle.setAttribute('height', 10);
        bottomHandle.setAttribute('fill', '#ffffff');
        bottomHandle.setAttribute('stroke', '#000000');
        bottomHandle.classList.add('resize-handle');
        bottomHandle.dataset.shapeId = this.id;
        bottomHandle.dataset.position = 'bottom';

        // הוספת נקודות השליטה לאזור הציור
        canvas.appendChild(rightHandle);
        canvas.appendChild(bottomHandle);

        // הגדרת אירועי גרירה לנקודות השליטה
        this.setupResizeHandleDrag(rightHandle, 'right');
        this.setupResizeHandleDrag(bottomHandle, 'bottom');
    }

    /**
     * הגדרת אירועי גרירה לנקודות שינוי גודל
     * @param {SVGElement} handle - אלמנט נקודת השליטה
     * @param {string} position - מיקום נקודת השליטה (right או bottom)
     */
    setupResizeHandleDrag(handle, position) {
        let startX, startY, startRx, startRy;

        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            startX = e.clientX;
            startY = e.clientY;
            startRx = this.props.rx;
            startRy = this.props.ry;

            const mousemove = (moveEvent) => {
                moveEvent.preventDefault();

                if (position === 'right') {
                    const dx = moveEvent.clientX - startX;
                    // עדכון rx בהתאם לשינוי במיקום X
                    this.updateProperties({ rx: Math.max(10, startRx + dx) });
                } else if (position === 'bottom') {
                    const dy = moveEvent.clientY - startY;
                    // עדכון ry בהתאם לשינוי במיקום Y
                    this.updateProperties({ ry: Math.max(10, startRy + dy) });
                }
                // רענון נקודות שינוי הגודל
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
     * עדכון מיקום האליפסה בזמן גרירה
     * @param {number} dx - שינוי במיקום X
     * @param {number} dy - שינוי במיקום Y
     */
    updatePosition(dx, dy) {
        this.updateProperties({
            cx: parseFloat(this.props.cx) + dx,
            cy: parseFloat(this.props.cy) + dy
        });

        // במידה והאליפסה נבחרה, עדכון מיקום נקודות שינוי הגודל
        if (this.selected) {
            this.createResizeHandles();
        }
    }
}
