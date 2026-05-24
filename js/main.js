// main.js - קובץ ראשי של האפליקציה

import eventBus from './eventBus.js';
import Sidebar from './components/Sidebar.js';
import Canvas from './components/Canvas.js';
import PropertiesPanel from './components/PropertiesPanel.js';
import { saveDrawing, loadDrawing, getDrawingsList } from './utils/storage.js';

/**
 * פונקציה ראשית המאתחלת את האפליקציה
 */
function initApp() {
  console.log('מאתחל את אפליקציית לוח הציור האינטראקטיבי...');
  
  // אתחול הרכיבים העיקריים
  const sidebar = new Sidebar('#sidebar');
  const canvas = new Canvas('#drawing-canvas');
  const propertiesPanel = new PropertiesPanel('#properties-panel');
  
  // אתחול כפתורי שמירה וטעינה
  initSaveLoadButtons();
  
  // אתחול לוח הצבעים
  initColorPalette();
  
  console.log('האפליקציה אותחלה בהצלחה');
}

/**
 * אתחול כפתורי שמירה וטעינה
 */
function initSaveLoadButtons() {
  const saveBtn = document.getElementById('save-btn');
  const loadBtn = document.getElementById('load-btn');
  const drawingNameInput = document.getElementById('drawing-name');
  
  // אירוע לחיצה על כפתור שמירה
  saveBtn.addEventListener('click', () => {
    const drawingName = drawingNameInput.value.trim() || `ציור-${new Date().toLocaleString('he-IL')}`;
    eventBus.publish('saveDrawing', drawingName);
  });
  
  // אירוע לחיצה על כפתור טעינה
  loadBtn.addEventListener('click', () => {
    // יצירת דיאלוג לבחירת ציור
    createLoadDialog();
  });
  
  // הרשמה לאירוע שמירת ציור
  eventBus.subscribe('saveDrawing', (drawingName) => {
    const canvasElement = document.getElementById('drawing-canvas');

    console.log('שמירת ציור...');
    console.log(canvasElement);
    const shapes = Array.from(canvasElement.querySelectorAll('.shape')).map(shape => {
      return {
        type: shape.dataset.type,
        props: shape.dataset.attributes ? JSON.parse(shape.dataset.attributes) : {}
        //attributes: JSON.parse(shape.dataset.attributes),
        //styles: JSON.parse(shape.dataset.styles)
      };
    });
    saveDrawing(drawingName, shapes);
    //alert(`הציור "${drawingName}" נשמר בהצלחה!`);
  });
}

/**
 * יצירת דיאלוג לבחירת ציור לטעינה
 */
function createLoadDialog() {
  const drawingsList = getDrawingsList();
  
  if (drawingsList.length === 0) {
    alert('אין ציורים שמורים');
    return;
  }
  
  // בדיקה אם יש כבר דיאלוג פתוח
  const existingDialog = document.querySelector('.load-dialog');
  if (existingDialog) {
    existingDialog.remove();
  }
  
  // יצירת דיאלוג
  const dialog = document.createElement('div');
  dialog.className = 'load-dialog card';
  
  // כותרת
  const header = document.createElement('h3');
  header.textContent = 'בחר ציור לטעינה';
  dialog.appendChild(header);
  
  // רשימת ציורים
  const list = document.createElement('ul');
  list.style.cssText = `
    margin: 20px 0;
    padding: 0;
    list-style: none;
  `;
  
  drawingsList.forEach(drawing => {
    const item = document.createElement('li');
    item.style.cssText = `
      padding: 10px;
      border-bottom: 1px solid #eee;
      cursor: pointer;
      transition: background-color 0.2s;
    `;
    item.textContent = drawing;
    
    item.addEventListener('mouseover', () => {
      item.style.backgroundColor = '#f8f9fa';
    });
    
    item.addEventListener('mouseout', () => {
      item.style.backgroundColor = 'transparent';
    });
    
    item.addEventListener('click', () => {
      const shapes = loadDrawing(drawing);
      eventBus.publish('loadDrawing', shapes);
      document.getElementById('drawing-name').value = drawing;
      dialog.remove();
      overlay.remove();
    });
    
    list.appendChild(item);
  });
  
  dialog.appendChild(list);
  
  // כפתור סגירה
  const closeButton = document.createElement('button');
  closeButton.className = 'btn btn-secondary';
  closeButton.textContent = 'ביטול';
  closeButton.addEventListener('click', () => {
    dialog.remove();
    overlay.remove();
  });
  
  dialog.appendChild(closeButton);
  
  // רקע אפור (overlay)
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0,0,0,0.5);
    z-index: 999;
  `;
  
  overlay.addEventListener('click', () => {
    dialog.remove();
    overlay.remove();
  });
  
  document.body.appendChild(overlay);
  document.body.appendChild(dialog);
}

/**
 * אתחול לוח הצבעים
 */
function initColorPalette() {
  const fillColors = document.getElementById('fill-colors');
  const strokeColors = document.getElementById('stroke-colors');
  
  // טיפול בלחיצה על צבע מילוי
  fillColors.addEventListener('click', (event) => {
    if (event.target.classList.contains('color-option')) {
      const color = event.target.dataset.color;

      // הסרת הבחירה מכל האפשרויות
      fillColors.querySelectorAll('.color-option').forEach(option => {
        option.classList.remove('selected');
      });
      
      // סימון האפשרות הנבחרת
      event.target.classList.add('selected');
      
      // פרסום האירוע
      eventBus.publish('fillColorChanged', color);
    }
  });
  
  // טיפול בלחיצה על צבע מסגרת
  strokeColors.addEventListener('click', (event) => {
    if (event.target.classList.contains('color-option')) {
      const color = event.target.dataset.color;
      
      // הסרת הבחירה מכל האפשרויות
      strokeColors.querySelectorAll('.color-option').forEach(option => {
        option.classList.remove('selected');
      });
      
      // סימון האפשרות הנבחרת
      event.target.classList.add('selected');
      
      // פרסום האירוע
      eventBus.publish('strokeColorChanged', color);
    }
  });
  
  // בחירת צבעי ברירת מחדל
  const defaultFill = fillColors.querySelector('[data-color="#FF5252"]');
  const defaultStroke = strokeColors.querySelector('[data-color="#000000"]');
  
  if (defaultFill) defaultFill.classList.add('selected');
  if (defaultStroke) defaultStroke.classList.add('selected');
}

// הרצת הפונקציה הראשית לאחר טעינת המסמך
document.addEventListener('DOMContentLoaded', initApp);