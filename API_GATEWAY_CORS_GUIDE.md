# Guía Completa: Configurar CORS en AWS API Gateway

## 🎯 Objetivo

Permitir que `https://rapiserv-792e0.web.app` pueda hacer requests a tu API Gateway sin errores de CORS.

## 📋 Opción 1: Configurar CORS en API Gateway (Más Fácil)

### Paso a Paso:

1. **Accede a AWS Console**:
   ```
   https://console.aws.amazon.com/apigateway
   ```

2. **Selecciona tu API**:
   - Busca la API que tiene el endpoint: `qwu6iehn9d.execute-api.us-east-1.amazonaws.com`
   - Haz clic en ella

3. **Para cada recurso que uses**:

   **a) Navega al recurso:**
   - En el panel izquierdo, expande "Resources"
   - Busca `/api/products` (o el recurso que necesites)
   - Haz clic en él

   **b) Habilita CORS:**
   - En la parte superior, haz clic en **"Actions"** → **"Enable CORS"**
   - Se abrirá un formulario, completa:
     - **Access-Control-Allow-Origin**: 
       ```
       https://rapiserv-792e0.web.app
       ```
       (O usa `*` para permitir todos los orígenes - solo para desarrollo)
     
     - **Access-Control-Allow-Headers**: 
       ```
       Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token
       ```
     
     - **Access-Control-Allow-Methods**: 
       ```
       GET,POST,PUT,DELETE,OPTIONS
       ```
     
     - **Access-Control-Allow-Credentials**: (deja vacío o marca si usas cookies)
   
   **c) Confirma:**
   - Haz clic en **"Enable CORS and replace existing CORS headers"**
   - Confirma cuando te pregunte si quieres reemplazar headers existentes

   **d) Repite para todos los recursos:**
   - `/api/auth`
   - `/api/products`
   - `/api/orders`
   - `/api/payments`

4. **⚠️ CRÍTICO - Deploy la API:**
   - En el panel izquierdo, haz clic en **"Actions"** → **"Deploy API"**
   - Selecciona el stage: **`dev`**
   - (Opcional) Agrega una descripción: "Enable CORS for Firebase"
   - Haz clic en **"Deploy"**
   - **SIN ESTE PASO, LOS CAMBIOS NO SE APLICARÁN**

5. **Espera y verifica:**
   - Espera 1-2 minutos para que los cambios se propaguen
   - Recarga tu aplicación en Firebase
   - Los errores de CORS deberían desaparecer

## 📋 Opción 2: Agregar CORS en las Lambdas

Si prefieres manejar CORS directamente en el código de las Lambdas:

### Para Node.js/TypeScript:

```typescript
// Helper para headers CORS
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://rapiserv-792e0.web.app',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Credentials': 'true'
};

export const handler = async (event: any) => {
  // Manejar preflight (OPTIONS)
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ''
    };
  }
  
  // Tu lógica normal aquí
  const result = await tuLogica();
  
  return {
    statusCode: 200,
    headers: corsHeaders,  // ← Agregar en TODAS las respuestas
    body: JSON.stringify(result)
  };
};
```

### Para Python:

```python
CORS_HEADERS = {
    'Access-Control-Allow-Origin': 'https://rapiserv-792e0.web.app',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
    'Access-Control-Allow-Credentials': 'true'
}

def lambda_handler(event, context):
    # Manejar preflight (OPTIONS)
    if event['httpMethod'] == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': CORS_HEADERS,
            'body': ''
        }
    
    # Tu lógica normal aquí
    result = tu_logica()
    
    return {
        'statusCode': 200,
        'headers': CORS_HEADERS,  # ← Agregar en TODAS las respuestas
        'body': json.dumps(result)
    }
```

## 🔍 Verificar que Funciona

Después de configurar, verifica con:

```bash
curl -X OPTIONS https://qwu6iehn9d.execute-api.us-east-1.amazonaws.com/dev/api/products \
  -H "Origin: https://rapiserv-792e0.web.app" \
  -H "Access-Control-Request-Method: GET" \
  -v
```

Deberías ver en la respuesta:
```
< Access-Control-Allow-Origin: https://rapiserv-792e0.web.app
< Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS
```

## ⚠️ Puntos Importantes

1. **Siempre haz Deploy** después de cambiar CORS en API Gateway
2. **Agrega headers en TODAS las respuestas** si usas la opción de Lambda
3. **Maneja OPTIONS** (preflight) en tus Lambdas
4. **Permite ambos dominios** si es necesario: `web.app` y `firebaseapp.com`

## 🚨 Troubleshooting

- **Error persiste**: Verifica que hayas hecho Deploy de la API
- **Solo algunos endpoints funcionan**: Configura CORS para cada recurso
- **Preflight falla**: Asegúrate de manejar OPTIONS en tus Lambdas o habilitarlo en API Gateway

