# Configuración de la API de ExerciseDB

Ya tienes una suscripción activa a ExerciseDB en RapidAPI. Ahora solo necesitas configurar tu clave de API.

## Pasos para obtener tu clave de API:

1. **Ve a la página de ExerciseDB en RapidAPI:**
   https://rapidapi.com/ascendapi/api/exercisedb-api1

2. **Inicia sesión** con tu cuenta de RapidAPI

3. **Busca la sección "Code Snippets"** en la página (generalmente en el centro)

4. **Copia tu X-RapidAPI-Key** que aparece en los ejemplos de código. Se verá algo así:
   ```
   'X-RapidAPI-Key': 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0'
   ```

5. **Abre el archivo** `src/config/api.config.ts`

6. **Reemplaza** `'YOUR_RAPIDAPI_KEY'` con tu clave real:
   ```typescript
   export const RAPIDAPI_KEY = 'tu_clave_aqui';
   ```

7. **Guarda el archivo** y reinicia la aplicación

## Verificar que funciona:

1. Abre la aplicación
2. Ve a la pestaña **Ejercicios**
3. Toca el botón **"Buscar en API"**
4. Intenta buscar un ejercicio (por ejemplo: "bench press")
5. Si ves resultados, ¡la API está configurada correctamente! 🎉

## Límites del plan gratuito:

- **500 solicitudes por mes**
- Suficiente para uso personal
- Si necesitas más, puedes actualizar tu plan en RapidAPI

## Solución de problemas:

### Error: "API key inválida o no autorizada"
- Verifica que copiaste la clave completa
- Asegúrate de que no haya espacios al inicio o final
- Verifica que tu suscripción esté activa en RapidAPI

### Error: "Límite de solicitudes excedido"
- Has alcanzado el límite mensual de tu plan
- Espera hasta el próximo mes o actualiza tu plan

### La aplicación funciona sin configurar la API
- Sí, puedes usar la app sin la API
- Solo no podrás buscar nuevos ejercicios desde ExerciseDB
- Puedes agregar ejercicios manualmente o usar los que ya tengas guardados

## Nota importante:

**NO compartas tu clave de API públicamente** ni la subas a repositorios públicos de GitHub.


