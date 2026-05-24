/**
 * מחלקה עבור צורת טקסט ב-SVG
 * מורשת מ־Shape ומממשת את הלוגיקה הייחודית לטקסט.
 */
import Shape from './Shape.js';
import eventBus from '../eventBus.js';

export default class Text extends Shape {
    /**
     * יוצר טקסט עם מאפיינים התחלתיים
     * @param {Object} initialProps - מאפייני התחלתיים (אופציונלי)
     */
    constructor(initialProps = {}) {
        super('text', {
            x: 150,              // מיקום X של הטקסט
            y: 150,              // מיקום Y של הטקסט
            content: 'Sample Text', // תוכן ברירת מחדל
            fontSize: 16,        // גודל גופן ברירת מחדל
            fontFamily: 'Arial, sans-serif', // משפחת גופנים
            ...initialProps
        });
    }

    /**
     * יצירת אלמנט טקסט ב-SVG והוספתו לאלמנט האב
     * @param {SVGElement} parent - אלמנט האב שאליו תתווסף הצורת הטקסט
     */
    create(parent) {
        // יצירת אלמנט SVG מסוג 'text'
        this.element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        this.element.dataset.shapeId = this.id;
        this.element.dataset.type = this.type;
        this.element.dataset.attributes = JSON.stringify(this.props);
        
        // עדכון מאפיינים ספציפיים לטקסט (מיקום, גופן, תוכן)
        this.updateSpecificAttributes();

        // עדכון מאפיינים משותפים (כמו צבע מילוי, מסגרת)
        this.refresh();

        // הוספת מאזין לאירוע לחיצה, לדיווח לבחירת הצורה
        this.element.addEventListener('click', (e) => {
            e.stopPropagation();
            eventBus.publish('shape:clicked', this);
        });

        // הפעלת תכונת גרירה
        this.enableDragging();

        // הוספת אלמנט הטקסט לאזור הציור
        parent.appendChild(this.element);
        return this;
    }

    /**
     * עדכון מאפיינים ספציפיים לטקסט (מיקום, תכונות גופן ותוכן)
     */
    updateSpecificAttributes() {
        if (!this.element) return;

        // הגדרת מיקום הטקסט
        this.element.setAttribute('x', this.props.x);
        this.element.setAttribute('y', this.props.y);

        // הגדרת תכונות גופן
        this.element.setAttribute('font-size', this.props.fontSize);
        this.element.setAttribute('font-family', this.props.fontFamily);

        // עדכון תוכן הטקסט – שימוש ב־textContent למניעת XSS
        this.element.textContent = this.props.content;
    }

    /**
     * עדכון מיקום הטקסט בזמן גרירה
     * @param {number} dx - שינוי במיקום X
     * @param {number} dy - שינוי במיקום Y
     */
    updatePosition(dx, dy) {
        this.updateProperties({
            x: parseFloat(this.props.x) + dx,
            y: parseFloat(this.props.y) + dy
        });
    }

    /**
     * יצירת נקודת שינוי גודל לטקסט (לדוגמה, לשינוי גודל הגופן)
     * במקרה זה, יוצרת נקודת שליטה בתחתית-ימין לשינוי fontSize.
     */
    createResizeHandles() {
        // הסרת נקודות שינוי גודל קיימות
        this.removeResizeHandles();

        const canvas = document.getElementById('drawing-canvas');

        // יצירת נקודת שליטה בתחתית-ימין
        const bottomRightHandle = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        // המיקום של נקודת השליטה מחושב באופן יחסי למיקום הטקסט
        bottomRightHandle.setAttribute('x', parseFloat(this.props.x) + 50);
        bottomRightHandle.setAttribute('y', parseFloat(this.props.y) - parseFloat(this.props.fontSize));
        bottomRightHandle.setAttribute('width', 10);
        bottomRightHandle.setAttribute('height', 10);
        bottomRightHandle.setAttribute('fill', '#ffffff');
        bottomRightHandle.setAttribute('stroke', '#000000');
        bottomRightHandle.classList.add('resize-handle');
        bottomRightHandle.dataset.shapeId = this.id;
        bottomRightHandle.dataset.position = 'bottomRight';

        canvas.appendChild(bottomRightHandle);

        // הגדרת אירועי גרירה לנקודת השליטה
        this.setupResizeHandleDrag(bottomRightHandle, 'bottomRight');
    }

    /**
     * הגדרת אירועי גרירה לנקודת שינוי גודל עבור טקסט
     * @param {SVGElement} handle - אלמנט נקודת השליטה
     * @param {string} position - מיקום נקודת השליטה (למשל, bottomRight)
     */
    setupResizeHandleDrag(handle, position) {
        let startX, startY, startFontSize;

        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            startX = e.clientX;
            startY = e.clientY;
            startFontSize = this.props.fontSize;

            const mousemove = (moveEvent) => {
                moveEvent.preventDefault();
                const dx = moveEvent.clientX - startX;
                // חישוב גודל גופן חדש בהתאם לתנועת העכבר (עם מינימום של 8)
                const newFontSize = Math.max(8, startFontSize + dx * 0.2);
                this.updateProperties({ fontSize: newFontSize });
                // עדכון נקודת השליטה בהתאם לשינוי הגודל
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
}
