/**
 * PropertiesPanel.js - מחלקה המנהלת את תיבת המאפיינים
 * אחראית על:
 * - הצגת מאפייני הצורה הנבחרת
 * - קבלת שינויים במאפיינים מהמשתמש ועדכון הצורה
 * - ניהול תצוגת הפאנל (ריק/מלא) בהתאם למצב הבחירה
 */
import eventBus from '../eventBus.js';

export default class PropertiesPanel {
    /**
     * יוצר מופע של מנהל תיבת המאפיינים
     * @param {string} panelSelector - הבוחר CSS של אלמנט הפאנל
     */
    constructor(panelSelector) {
        this.panelElement = document.querySelector(panelSelector);
        this.propertiesContainer = this.panelElement.querySelector('#properties-container');
        this.currentShapeId = null;
        this.currentShapeType = null;
        
        // אתחול האזנה לאירועים
        this.initEventListeners();
        
        console.log('אתחול PropertiesPanel הושלם');
    }
    
    /**
     * אתחול מאזיני אירועים
     */
    initEventListeners() {
        eventBus.subscribe('shape:selected', this.displayShapeProperties.bind(this));
        eventBus.subscribe('shape:deselected', this.clearProperties.bind(this));
        
        // האזנה לשינויי צבע
        eventBus.subscribe('fillColorChanged', this.handleFillColorChange.bind(this));
        eventBus.subscribe('strokeColorChanged', this.handleStrokeColorChange.bind(this));
    }
    
    /**
     * הצגת מאפייני הצורה שנבחרה
     * @param {Object} data - נתוני הצורה שנבחרה
     */
    displayShapeProperties(data) {
        console.log('מציג מאפייני צורה:', data.type, data.id);
        
        // שמירת מידע על הצורה הנוכחית
        this.currentShapeId = data.id;
        this.currentShapeType = data.type;
        
        // ניקוי הפאנל
        this.propertiesContainer.innerHTML = '';
        
        // יצירת טופס עבור המאפיינים
        const form = document.createElement('form');
        form.className = 'properties-form';
        form.addEventListener('submit', (e) => e.preventDefault());
        
        // הוספת שדות שונים בהתאם לסוג הצורה
        switch (data.type) {
            case 'circle':
                this.addNumberInput(form, 'cx', 'מרכז X', data.props.cx);
                this.addNumberInput(form, 'cy', 'מרכז Y', data.props.cy);
                this.addNumberInput(form, 'r', 'רדיוס', data.props.r);
                break;
                
            case 'rectangle':
                this.addNumberInput(form, 'x', 'מיקום X', data.props.x);
                this.addNumberInput(form, 'y', 'מיקום Y', data.props.y);
                this.addNumberInput(form, 'width', 'רוחב', data.props.width);
                this.addNumberInput(form, 'height', 'גובה', data.props.height);
                break;
                
            case 'ellipse':
                this.addNumberInput(form, 'cx', 'מרכז X', data.props.cx);
                this.addNumberInput(form, 'cy', 'מרכז Y', data.props.cy);
                this.addNumberInput(form, 'rx', 'רדיוס X', data.props.rx);
                this.addNumberInput(form, 'ry', 'רדיוס Y', data.props.ry);
                break;
                
            case 'text':
                this.addNumberInput(form, 'x', 'מיקום X', data.props.x);
                this.addNumberInput(form, 'y', 'מיקום Y', data.props.y);
                this.addTextInput(form, 'content', 'טקסט', data.props.content);
                this.addNumberInput(form, 'fontSize', 'גודל גופן', data.props.fontSize);
                break;
                
            default:
                console.error('סוג צורה לא מוכר:', data.type);
                return;
        }
        
        // הוספת שדות צבע משותפים
        this.addColorInfo(form, 'fill', 'צבע מילוי', data.props.fill);
        this.addColorInfo(form, 'stroke', 'צבע מסגרת', data.props.stroke);
        this.addNumberInput(form, 'strokeWidth', 'עובי מסגרת', data.props.strokeWidth);
        
        // הוספת הטופס לפאנל
        this.propertiesContainer.appendChild(form);
    }
    
    /**
     * הוספת שדה קלט מספרי לטופס המאפיינים
     * @param {HTMLFormElement} form - אלמנט הטופס
     * @param {string} name - שם המאפיין
     * @param {string} label - תווית להצגה
     * @param {number} value - ערך נוכחי
     */
    addNumberInput(form, name, label, value) {
        const formGroup = document.createElement('div');
        formGroup.className = 'form-group';
        
        const labelElement = document.createElement('label');
        labelElement.htmlFor = `property-${name}`;
        labelElement.textContent = label;
        
        const input = document.createElement('input');
        input.type = 'number';
        input.id = `property-${name}`;
        input.name = name;
        input.value = value;
        input.step = name === 'strokeWidth' ? '0.5' : '1';
        
        // אירוע שינוי ערך
        input.addEventListener('change', () => {
            const newValue = parseFloat(input.value);
            const props = {};
            props[name] = newValue;
            
            eventBus.publish('shape:updateProperties', {
                id: this.currentShapeId,
                props: props
            });
        });
        
        formGroup.appendChild(labelElement);
        formGroup.appendChild(input);
        form.appendChild(formGroup);
    }
    
    /**
     * הוספת שדה קלט טקסט לטופס המאפיינים
     * @param {HTMLFormElement} form - אלמנט הטופס
     * @param {string} name - שם המאפיין
     * @param {string} label - תווית להצגה
     * @param {string} value - ערך נוכחי
     */
    addTextInput(form, name, label, value) {
        const formGroup = document.createElement('div');
        formGroup.className = 'form-group';
        const labelElement = document.createElement('label');
        labelElement.htmlFor = `property-${name}`;
        labelElement.textContent = label;
        
        const input = document.createElement('input');
        input.type = 'text';
        input.id = `property-${name}`;
        input.name = name;
        input.value = value;
        
        // אירוע שינוי ערך
        input.addEventListener('input', () => {
            const newValue = input.value;
            const props = {};
            props[name] = newValue;

            eventBus.publish('shape:updateProperties', {
                id: this.currentShapeId,
                props: props
            });
        });
        
        formGroup.appendChild(labelElement);
        formGroup.appendChild(input);
        form.appendChild(formGroup);
    }
    
    /**
     * הוספת מידע על צבע נוכחי (ללא שינוי ישיר - השינוי מתבצע דרך לוח הצבעים)
     * @param {HTMLFormElement} form - אלמנט הטופס
     * @param {string} name - שם המאפיין
     * @param {string} label - תווית להצגה
     * @param {string} value - ערך צבע נוכחי
     */
    addColorInfo(form, name, label, value) {
        const formGroup = document.createElement('div');
        formGroup.className = 'form-group color-info';
        
        const labelElement = document.createElement('label');
        labelElement.textContent = label;
        
        const colorPreview = document.createElement('div');
        colorPreview.className = 'color-preview';
        colorPreview.style.backgroundColor = value;
        colorPreview.dataset.type = name;
        
        const colorValue = document.createElement('span');
        colorValue.className = 'color-value';
        colorValue.textContent = value;
        colorValue.dataset.type = name;
        
        formGroup.appendChild(labelElement);
        formGroup.appendChild(colorPreview);
        formGroup.appendChild(colorValue);
        form.appendChild(formGroup);
    }
    
    /**
     * ניקוי פאנל המאפיינים (כאשר אין צורה נבחרת)
     */
    clearProperties() {
        console.log('ניקוי פאנל המאפיינים');
        
        this.currentShapeId = null;
        this.currentShapeType = null;
        
        this.propertiesContainer.innerHTML = `
            <p class="empty-message">בחר צורה כדי לראות את המאפיינים שלה</p>
        `;
    }
    
    /**
     * טיפול בשינוי צבע מילוי
     * @param {string} color - הצבע החדש
     */
    handleFillColorChange(color) {
        if (!this.currentShapeId) return;
        
        // עדכון תצוגת הצבע בפאנל
        const colorPreview = this.propertiesContainer.querySelector('.color-preview[data-type="fill"]');
        const colorValue = this.propertiesContainer.querySelector('.color-value[data-type="fill"]');
        
        if (colorPreview && colorValue) {
            colorPreview.style.backgroundColor = color;
            colorValue.textContent = color;
        }
        
        // שליחת אירוע עדכון צבע לצורה
        eventBus.publish('color:fillChanged', color);
    }
    
    /**
     * טיפול בשינוי צבע מסגרת
     * @param {string} color - הצבע החדש
     */
    handleStrokeColorChange(color) {
        if (!this.currentShapeId) return;
        
        // עדכון תצוגת הצבע בפאנל
        const colorPreview = this.propertiesContainer.querySelector('.color-preview[data-type="stroke"]');
        const colorValue = this.propertiesContainer.querySelector('.color-value[data-type="stroke"]');
        
        if (colorPreview && colorValue) {
            colorPreview.style.backgroundColor = color;
            colorValue.textContent = color;
        }
        
        // שליחת אירוע עדכון צבע לצורה
        eventBus.publish('color:strokeChanged', color);
    }
}