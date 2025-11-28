# 🔑 Cómo obtener tu clave de API de ExerciseDB

Ya tienes una suscripción activa, ahora solo necesitas copiar tu clave.

## Opción 1: Desde la página de ExerciseDB (Recomendado)

1. **Abre este enlace en tu navegador:**
   👉 https://rapidapi.com/ascendapi/api/exercisedb-api1

2. **Inicia sesión** si no lo has hecho

3. **Busca la sección "Code Snippets"** (generalmente está en el centro de la página)

4. **Verás algo como esto:**
   ```javascript
   const options = {
     method: 'GET',
     headers: {
       'X-RapidAPI-Key': 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',  // ← ESTA ES TU CLAVE
       'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
     }
   };
   ```

5. **Copia el valor** que aparece después de `'X-RapidAPI-Key':`

6. **Pégalo en el archivo** `src/config/api.config.ts`:
   ```typescript
   export const RAPIDAPI_KEY = 'TU_CLAVE_AQUI';
   ```

## Opción 2: Desde tu Dashboard de RapidAPI

1. Ve a: https://rapidapi.com/developer/dashboard

2. En el menú lateral, busca **"My Apps"** o **"Default Application"**

3. Ahí encontrarás tu **Application Key** o **API Key**

4. Copia esa clave y pégala en `src/config/api.config.ts`

## Opción 3: Desde la pestaña de Endpoints

1. Ve a: https://rapidapi.com/ascendapi/api/exercisedb-api1/endpoints

2. Haz clic en cualquier endpoint (por ejemplo: "Get All Exercises")

3. En el lado derecho verás **"Test Endpoint"**

4. Ahí aparecerá tu **X-RapidAPI-Key**

---

## ⚠️ Nota Importante

El mensaje que recibiste:
```
Subscription creation failed for User: 8483364 and API: api_af6ee38a-59d6-4f54-9d13-ffba7764e5c7 - 
There is already an existing 'ACTIVE' subscription
```

**Esto es BUENO** ✅ - Significa que ya tienes una suscripción activa y no necesitas crear otra.

Solo necesitas obtener tu clave de API siguiendo los pasos de arriba.

---

## 📝 Ejemplo de cómo debería verse tu archivo

**Archivo: `src/config/api.config.ts`**

```typescript
// ANTES (así está ahora):
export const RAPIDAPI_KEY = 'YOUR_RAPIDAPI_KEY';

// DESPUÉS (así debería quedar con tu clave real):
export const RAPIDAPI_KEY = 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0';
```

---

## ✅ Verificar que funciona

Después de configurar tu clave:

1. Guarda el archivo
2. Reinicia la aplicación: `npm start`
3. Abre la app en tu dispositivo/emulador
4. Ve a **Ejercicios** → **Buscar en API**
5. Busca "bench press"
6. Si ves resultados, ¡funciona! 🎉

---

¿Necesitas ayuda para encontrar tu clave? Avísame y te guío paso a paso.


