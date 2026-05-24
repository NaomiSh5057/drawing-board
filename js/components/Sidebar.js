// Sidebar.js - מחלקה המטפלת בתפריט הצורות

import eventBus from '../eventBus.js';

/**
 * מחלקה לניהול ה-Sidebar עם אפשרויות הצורות
 */
class Sidebar {
  /**
   * @param {string} selector - בורר CSS לאלמנט ה-Sidebar
   */
  constructor(selector) {
    this.element = document.querySelector(selector);
    this.shapesList = this.element.querySelector('#shapes-list');
    this.shapes = [
      { name: 'עיגול', type: 'circle', iconSvg: this.createSvgElement('circle') },
      { name: 'ריבוע', type: 'rectangle', iconSvg: this.createSvgElement('square') },
      { name: 'מלבן', type: 'rectangle', iconSvg: this.createSvgElement('rectangle') },
      { name: 'אליפסה', type: 'ellipse', iconSvg: this.createSvgElement('ellipse') },
      { name: 'טקסט', type: 'text', iconSvg: this.createSvgElement('text') }
    ];
    this.init();
  }

  /**
   * אתחול הקומפוננטה
   */
  init() {
    this.renderShapes();
    this.bindEvents();
  }

  /**
   * הוספת האזנה לאירועים
   */
  bindEvents() {
    this.shapesList.addEventListener('click', (event) => this.handleShapeClick(event));
  }

  /**
   * טיפול בלחיצה על צורה
   * @param {Event} event - אירוע הלחיצה
   */
  handleShapeClick(event) {
    const shapeItem = event.target.closest('.shape-item');
    if (!shapeItem) return;
    
    const type = shapeItem.dataset.type;
    const name = shapeItem.dataset.name;

    let defaultAttributes;
    let defaultStyles = {
      fill: document.querySelector('#fill-colors .selected')?.dataset.color || '#FF5252',
      stroke: document.querySelector('#stroke-colors .selected')?.dataset.color || '#000000',
      strokeWidth: 2
    };
    
    switch (type) {
      case 'circle':
        defaultAttributes = { cx: 100, cy: 100, r: 50 };
        break;
      case 'rectangle':
        defaultAttributes = { x: 50, y: 50, width: 100, height: name === 'ריבוע' ? 100 : 60 };
        break;
      case 'ellipse':
        defaultAttributes = { cx: 100, cy: 100, rx: 70, ry: 40 };
        break;
      case 'text':
        defaultAttributes = { x: 100, y: 100, text: 'טקסט חדש' };
        defaultStyles = { ...defaultStyles, fill: '#000000', fontSize: 20, fontFamily: 'Arial', textAnchor: 'middle' };
        break;
    }
    
    eventBus.publish('addShape', { type, name, attributes: defaultAttributes, styles: defaultStyles });
  }

  /**
   * רינדור הצורות בתפריט בצורה מאובטחת
   */
  renderShapes() {
    this.shapesList.textContent = ''; // מנקה את הרשימה בצורה בטוחה
    
    for (const shape of this.shapes) {
      const shapeElement = document.createElement('div');
      shapeElement.className = 'shape-item';
      shapeElement.dataset.type = shape.type;
      shapeElement.dataset.name = shape.name;
      
      const iconWrapper = document.createElement('div');
      iconWrapper.className = 'shape-icon';
      iconWrapper.appendChild(shape.iconSvg);
      
      const nameElement = document.createElement('div');
      nameElement.className = 'shape-name';
      nameElement.textContent = shape.name;
      
      shapeElement.appendChild(iconWrapper);
      shapeElement.appendChild(nameElement);
      
      this.shapesList.appendChild(shapeElement);
    }
  }

  /**
   * יצירת אלמנט SVG במקום שימוש ב-innerHTML
   * @param {string} type - סוג הצורה
   * @returns {SVGElement} - אלמנט ה-SVG שנוצר
   */
  createSvgElement(type) {
    const xmlns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(xmlns, 'svg');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('viewBox', '0 0 24 24');

    let shape;
    switch (type) {
      case 'circle':
        shape = document.createElementNS(xmlns, 'circle');
        shape.setAttribute('cx', '12');
        shape.setAttribute('cy', '12');
        shape.setAttribute('r', '10');
        break;
      case 'square':
        shape = document.createElementNS(xmlns, 'rect');
        shape.setAttribute('x', '2');
        shape.setAttribute('y', '2');
        shape.setAttribute('width', '20');
        shape.setAttribute('height', '20');
        break;
      case 'rectangle':
        shape = document.createElementNS(xmlns, 'rect');
        shape.setAttribute('x', '2');
        shape.setAttribute('y', '6');
        shape.setAttribute('width', '20');
        shape.setAttribute('height', '12');
        break;
      case 'ellipse':
        shape = document.createElementNS(xmlns, 'ellipse');
        shape.setAttribute('cx', '12');
        shape.setAttribute('cy', '12');
        shape.setAttribute('rx', '10');
        shape.setAttribute('ry', '6');
        break;
      case 'text':
        shape = document.createElementNS(xmlns, 'text');
        shape.setAttribute('x', '12');
        shape.setAttribute('y', '16');
        shape.setAttribute('text-anchor', 'middle');
        shape.setAttribute('font-size', '16');
        shape.textContent = 'א';
        break;
    }
    
    shape.setAttribute('fill', '#ccc');
    shape.setAttribute('stroke', '#333');
    shape.setAttribute('stroke-width', '2');
    
    svg.appendChild(shape);
    return svg;
  }
}

export default Sidebar;
