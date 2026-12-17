/* Configuración de Firebase para el modo online (Realtime Database + autenticación anónima).
   Estos valores NO son secretos: van en el código de cualquier web con Firebase. La seguridad
   la ponen las reglas de database.rules.json, no esta clave.
   Rellénalos con los de tu proyecto: Consola de Firebase → Configuración del proyecto →
   Tus apps → Web → «Configuración del SDK». Mientras apiKey o databaseURL estén vacíos,
   el modo online aparece como «no configurado» y el resto de la web funciona igual. */
export const FIREBASE_CONFIG = {
  apiKey: '',
  authDomain: '',
  databaseURL: '', // p. ej. https://TU-PROYECTO-default-rtdb.europe-west1.firebasedatabase.app
  projectId: '',
  appId: '',
};
