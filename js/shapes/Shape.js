/**
 * מחלקת בסיס לכל סוגי הצורות
 * מגדירה מאפיינים ופעולות משותפות
 */
import eventBus from '../eventBus.js';
import { enableDragging } from '../utils/dragHelper.js';

export default class Shape {
    /**
     * @param {string} type - סוג הצורה (rectangle, circle, ellipse, text)
     * @param {Object} initialProps - מאפיינים התחלתיים של הצורה
     */
    constructor(type, initialProps = {}) {
        this.id = 'shape_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        this.type = type;
        this.element = null;
        this.selected = false;
        this.props = {
            fill: '#8BC34A',       // צבע מילוי ברירת מחדל
            stroke: '#000000',     // צבע מסגרת ברירת מחדל
            strokeWidth: 2,        // עובי קו ברירת מחדל
            ...initialProps
        };

        // רישום מאזינים לאירועי הצבע
        eventBus.subscribe('color:fillChanged', this.handleFillChange.bind(this));
        eventBus.subscribe('color:strokeChanged', this.handleStrokeChange.bind(this));
    }

    /**
     * יצירת אלמנט ה-SVG המתאים לצורה
     * @param {SVGElement} parent - אלמנט האב שלתוכו תתווסף הצורה
     */
    create(parent) {
        // יש לממש במחלקות היורשות
        throw new Error('Method create() must be implemented in child classes');
    }

    /**
     * עדכון מאפייני הצורה
     * @param {Object} props - מאפיינים לעדכון
     */
    updateProperties(props) {
        Object.assign(this.props, props);
        
        if (this.element) {
            this.element.dataset.attributes = JSON.stringify(this.props);
          }

        this.refresh();
    }

    /**
     * רענון מראה הצורה לאחר שינוי מאפיינים
     */
    refresh() {
        if (!this.element) return;

        // עדכון מאפיינים משותפים לכל הצורות
        this.element.setAttribute('fill', this.props.fill);
        this.element.setAttribute('stroke', this.props.stroke);
        this.element.setAttribute('stroke-width', this.props.strokeWidth);
        this.element.classList.add('shape');

        // עדכון מאפיינים ספציפיים לצורה (יש לממש במחלקות היורשות)
        this.updateSpecificAttributes();
    }

    /**
     * עדכון מאפיינים ספציפיים לצורה
     */
    updateSpecificAttributes() {
        // יש לממש במחלקות היורשות
    }

    /**
     * טיפול באירוע בחירת הצורה
     */
    select() {
        if (!this.element) return;

        this.selected = true;
        this.element.classList.add('selected');

        // יצירת נקודות שינוי גודל (רזייז)
        this.createResizeHandles();
        
        // הודעה לפאנל המאפיינים על בחירת הצורה
        eventBus.publish('shape:selected', {
            id: this.id,
            type: this.type,
            props: { ...this.props }
        });
    }

    /**
     * טיפול באירוע ביטול בחירת הצורה
     */
    deselect() {
        if (!this.element) return;

        this.selected = false;
        this.element.classList.remove('selected');
        
        // הסרת נקודות שינוי גודל
        this.removeResizeHandles();
    }

    /**
     * יצירת נקודות השליטה לשינוי גודל צורה
     */
    createResizeHandles() {
        // יש לממש במחלקות היורשות
    }

    /**
     * הסרת נקודות השליטה לשינוי גודל
     */
    removeResizeHandles() {
        const canvas = document.getElementById('drawing-canvas');
        const handles = canvas.querySelectorAll(`.resize-handle[data-shape-id="${this.id}"]`);
        handles.forEach(handle => handle.remove());
    }

    /**
     * הפעלת תכונת גרירה על הצורה
     */
    enableDragging() {
        if (this.element) {
            enableDragging(this.element, this);
        }
    }

    /**
     * טיפול בשינוי צבע מילוי
     * @param {string} color - הצבע החדש
     */
    handleFillChange(color) {
        if (this.selected) {
            this.updateProperties({ fill: color });
        }
    }

    /**
     * טיפול בשינוי צבע מסגרת
     * @param {string} color - הצבע החדש
     */
    handleStrokeChange(color) {
        if (this.selected) {
            this.updateProperties({ stroke: color });
        }
    }

    /**
     * המרת הצורה לפורמט JSON לצורך שמירה
     * @returns {Object} - ייצוג JSON של הצורה
     */
    toJSON() {
        return {
            id: this.id,
            type: this.type,
            props: { ...this.props }
        };
    }
}