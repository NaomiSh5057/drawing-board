/**
 * Canvas.js - מחלקה המנהלת את אזור הציור המרכזי
 * אחראית על:
 * - הוספת צורות לקנבס
 * - ניהול בחירת צורות
 * - טיפול בגרירת צורות
 * - ניהול שמירה וטעינה של ציורים
 */
import eventBus from '../eventBus.js';
import Circle from '../shapes/Circle.js';
import Rectangle from '../shapes/Rectangle.js';
import Ellipse from '../shapes/Ellipse.js';
import Text from '../shapes/Text.js';

export default class Canvas {
    /**
     * יוצר מופע של מנהל הקנבס
     * @param {string} canvasSelector - הבוחר CSS של אלמנט ה-SVG
     */
    constructor(canvasSelector) {
        this.canvasElement = document.querySelector(canvasSelector);
        this.shapes = []; // מערך לשמירת כל הצורות בקנבס
        this.selectedShape = null; // שמירת הצורה הנבחרת הנוכחית
        
        // אתחול האזנה לאירועים
        this.initEventListeners();
        
        console.log('אתחול Canvas הושלם');
    }
    
    /**
     * אתחול מאזיני אירועים
     */
    initEventListeners() {
        // האזנה לאירוע לחיצה על הקנבס - לביטול בחירת צורה
        this.canvasElement.addEventListener('click', this.handleCanvasClick.bind(this));
        
        // האזנה לאירועים דרך ה-EventBus
        eventBus.subscribe('addShape', this.addShape.bind(this));
        eventBus.subscribe('shape:clicked', this.selectShape.bind(this));
        eventBus.subscribe('shape:updateProperties', this.updateShapeProperties.bind(this));
        eventBus.subscribe('loadDrawing', this.loadDrawing.bind(this));
    }
    
    /**
     * טיפול בלחיצה על הקנבס
     * @param {MouseEvent} event - אירוע לחיצת העכבר
     */
    handleCanvasClick(event) {
        // בדיקה אם הלחיצה הייתה ישירות על הקנבס ולא על צורה
        if (event.target === this.canvasElement) {
            this.deselectCurrentShape();
        }
    }
    
    /**
     * הוספת צורה חדשה לקנבס
     * @param {Object} shapeData - נתוני הצורה להוספה
     */
    addShape(shapeData) {
        console.log('מוסיף צורה חדשה מסוג:', shapeData.type);
        
        let shape;
        
        // יצירת מופע של הצורה המתאימה לפי סוג
        switch (shapeData.type) {
            case 'circle':
                shape = new Circle();
                break;
            case 'rectangle':
                shape = new Rectangle();
                break;
            case 'ellipse':
                shape = new Ellipse();
                break;
            case 'text':
                const text = prompt('הכנס טקסט:', 'טקסט לדוגמה');
                if (!text) return; // אם המשתמש ביטל, לא מוסיפים טקסט
                shape = new Text({ content: text });
                break;
            default:
                console.error('סוג צורה לא ידוע:', shapeData.type);
                return;
        }
        
        // הוספת הצורה לקנבס ולמערך הצורות
        shape.create(this.canvasElement);
        this.shapes.push(shape);
        
        // בחירת הצורה החדשה
        this.selectShape(shape);
    }
    
    /**
     * בחירת צורה וביטול בחירה קודמת
     * @param {Shape} shape - הצורה לבחירה
     */
    selectShape(shape) {
        console.log('בחירת צורה:', shape.id);
        
        // ביטול בחירה קודמת אם יש
        this.deselectCurrentShape();
        
        // בחירת הצורה החדשה
        this.selectedShape = shape;
        shape.select();
    }
    
    /**
     * ביטול בחירת הצורה הנוכחית
     */
    deselectCurrentShape() {
        if (this.selectedShape) {
            this.selectedShape.deselect();
            this.selectedShape = null;
            
            // שליחת אירוע ריקון פאנל המאפיינים
            eventBus.publish('shape:deselected');
        }
    }
    
    /**
     * עדכון מאפייני צורה
     * @param {Object} data - אובייקט עם id הצורה והמאפיינים לעדכון
     */
    updateShapeProperties(data) {
        const shape = this.shapes.find(s => s.id === data.id);
        
        if (shape) {
            console.log('מעדכן מאפייני צורה:', data.id, data.props);
            shape.updateProperties(data.props);
        }
    }
    
    /**
     * טעינת ציור שמור
     * @param {Array} shapesData - מערך נתוני הצורות לטעינה
     */
    loadDrawing(shapesData) {
        console.log('טוען ציור:', shapesData.length, 'צורות');
        
        // איפוס קנבס - מחיקת כל הצורות הקיימות
        this.clearCanvas();
        
        // יצירת הצורות מחדש לפי הנתונים שנטענו
        shapesData.forEach(shapeData => {
            let shape;
            switch (shapeData.type) {
                case 'circle':
                    shape = new Circle(shapeData.props);
                    break;
                case 'rectangle':
                    shape = new Rectangle(shapeData.props);
                    break;
                case 'ellipse':
                    shape = new Ellipse(shapeData.props);
                    break;
                case 'text':
                    shape = new Text(shapeData.props);
                    break;
                default:
                    console.error('סוג צורה לא ידוע בעת טעינה:', shapeData.type);
                    return;
            }
            
            shape.create(this.canvasElement);
            this.shapes.push(shape);
        });
        
        console.log('הציור נטען בהצלחה');
    }
    
    /**
     * ניקוי הקנבס - הסרת כל הצורות
     */
    clearCanvas() {
        // ביטול בחירה קודמת
        this.deselectCurrentShape();
        
        // איפוס מערך הצורות
        this.shapes = [];
        
        // מחיקת כל הצורות מ-DOM
        const shapesElements = this.canvasElement.querySelectorAll('.shape, .resize-handle');
        shapesElements.forEach(element => element.remove());
    }
}