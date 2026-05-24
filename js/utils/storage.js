/**
 * storage.js - פונקציות שמירה וטעינה של ציורים ב-localStorage
 */

// מפתח אחיד שבו נשמרים כל הציורים ב-localStorage
const STORAGE_KEY = 'drawings';

/**
 * פונקציה פנימית לקבלת כל הציורים מ־localStorage.
 * אם אין ציורים שמורים, מוחזר אובייקט ריק.
 *
 * @returns {Object} אובייקט שבו המפתחות הם שמות הציורים והערכים הם מערכי הצורות
 */
function getAllDrawings() {
  const drawingsStr = localStorage.getItem(STORAGE_KEY);
  return drawingsStr ? JSON.parse(drawingsStr) : {};
}

/**
 * פונקציה פנימית לשמירת כל הציורים ב־localStorage.
 *
 * @param {Object} drawings - אובייקט המכיל את הציורים
 */
function saveAllDrawings(drawings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drawings));
}

/**
 * שמירת ציור חדש ב־localStorage.
 * הפונקציה מעדכנת את האובייקט השמור, כאשר שם הציור הוא המפתח.
 *
 * @param {string} drawingName - שם הציור לשמירה
 * @param {Array} shapes - מערך הצורות שמרכיבות את הציור
 */
export function saveDrawing(drawingName, shapes) {
  console.log('drawingName', drawingName);
  console.log('shapes', shapes);
  const drawings = getAllDrawings();
  drawings[drawingName] = shapes;
  saveAllDrawings(drawings);
}

/**
 * טעינת ציור מ־localStorage על פי שמו.
 *
 * @param {string} drawingName - שם הציור לטעינה
 * @returns {Array} מערך הצורות של הציור או מערך ריק אם הציור לא נמצא
 */
export function loadDrawing(drawingName) {
  const drawings = getAllDrawings();
  return drawings[drawingName] || [];
}

/**
 * קבלת רשימת שמות כל הציורים השמורים ב־localStorage.
 *
 * @returns {Array} מערך שמות הציורים
 */
export function getDrawingsList() {
  const drawings = getAllDrawings();
  return Object.keys(drawings);
}
