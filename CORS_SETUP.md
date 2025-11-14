# Configuración de CORS en AWS API Gateway

Para que la aplicación funcione correctamente en producción (Firebase), necesitas configurar CORS en tu API Gateway de AWS.

## ⚠️ PROBLEMA ACTUAL

Tu API Gateway está bloqueando requests desde `https://rapiserv-792e0.web.app` porque no tiene CORS configurado.

## 🚀 SOLUCIÓN RÁPIDA

**Tienes 2 opciones:**
1. **Configurar CORS en API Gateway** (Recomendado - más fácil)
2. **Agregar headers CORS en las Lambdas** (Alternativa - más control)

Ver `API_GATEWAY_CORS_GUIDE.md` para instrucciones detalladas paso a paso.
Ver `LAMBDA_CORS_EXAMPLES.md` para ejemplos de código en las Lambdas.

## ✅ SOLUCIÓN: Configurar CORS en AWS API Gateway

### Pasos Detallados:

1. **Accede a AWS Console**:
   - Ve a https://console.aws.amazon.com/apigateway
   - Selecciona tu API (la que tiene el endpoint `qwu6iehn9d.execute-api.us-east-1.amazonaws.com`)

2. **Para cada recurso que necesites** (`/api/auth`, `/api/products`, `/api/orders`, `/api/payments`):

   a. **Navega al recurso**:
      - En el panel izquierdo, expande "Resources"
      - Busca y selecciona el recurso (ej: `/api/products`)

   b. **Habilita CORS**:
      - Haz clic en "Actions" → "Enable CORS"
      - En el formulario que aparece, configura:
        - **Access-Control-Allow-Origin**: 
          ```
          https://rapiserv-792e0.web.app, https://rapiserv-792e0.firebaseapp.com
          ```
        - **Access-Control-Allow-Headers**: 
          ```
          Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token
          ```
        - **Access-Control-Allow-Methods**: 
          ```
          GET,POST,PUT,DELETE,OPTIONS
          ```
        - **Access-Control-Allow-Credentials**: (deja vacío o `true` si usas autenticación)
      - Haz clic en **"Enable CORS and replace existing CORS headers"**
      - Confirma cuando te pregunte si quieres reemplazar los headers existentes

   c. **Repite para todos los recursos**:
      - `/api/auth`
      - `/api/products`
      - `/api/orders`
      - `/api/payments`

3. **⚠️ CRÍTICO: Deploy la API**:
   - En el panel izquierdo, haz clic en "Actions" → **"Deploy API"**
   - Selecciona el stage: **`dev`**
   - (Opcional) Agrega una descripción: "Enable CORS for Firebase hosting"
   - Haz clic en **"Deploy"**
   - **SIN ESTE PASO, LOS CAMBIOS NO SE APLICARÁN**

4. **Verifica que funcione**:
   - Espera 1-2 minutos para que los cambios se propaguen
   - Recarga tu aplicación en Firebase
   - Los errores de CORS deberían desaparecer

## 🔧 Opción 2: Configurar CORS en las Lambdas (Alternativa)

Si no puedes configurar CORS en API Gateway, puedes agregar los headers directamente en las respuestas de tus Lambdas.

### Ejemplo para Lambda (TypeScript/Node.js):

```typescript
// En tus handlers Lambda
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://rapiserv-792e0.web.app',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Credentials': 'true'
};

// Para requests OPTIONS (preflight)
if (event.httpMethod === 'OPTIONS') {
  return {
    statusCode: 200,
    headers: corsHeaders,
    body: ''
  };
}

// Para otros métodos
return {
  statusCode: 200,
  headers: corsHeaders,
  body: JSON.stringify(data)
};
```

### Ejemplo para Lambda (Python):

```python
def lambda_handler(event, context):
    cors_headers = {
        'Access-Control-Allow-Origin': 'https://rapiserv-792e0.web.app',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Credentials': 'true'
    }
    
    # Para requests OPTIONS (preflight)
    if event['httpMethod'] == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': cors_headers,
            'body': ''
        }
    
    # Para otros métodos
    return {
        'statusCode': 200,
        'headers': cors_headers,
        'body': json.dumps(data)
    }
```

## ✅ Verificar CORS

Después de configurar, verifica con:

```bash
# Verificar preflight (OPTIONS)
curl -X OPTIONS https://qwu6iehn9d.execute-api.us-east-1.amazonaws.com/dev/api/products \
  -H "Origin: https://rapiserv-792e0.web.app" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Content-Type,Authorization" \
  -v

# Deberías ver en la respuesta:
# Access-Control-Allow-Origin: https://rapiserv-792e0.web.app
# Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS
```

## 🚨 Notas Importantes

1. **Siempre haz Deploy después de cambiar CORS** en API Gateway
2. **Los cambios pueden tardar 1-2 minutos** en propagarse
3. **Verifica ambos dominios**: `web.app` y `firebaseapp.com`
4. **Si usas autenticación**, asegúrate de incluir `Access-Control-Allow-Credentials: true`

## 📝 Troubleshooting

- **Error persiste después de configurar**: Verifica que hayas hecho Deploy de la API
- **Solo algunos endpoints funcionan**: Configura CORS para cada recurso individualmente
- **Preflight falla**: Asegúrate de que el método OPTIONS esté habilitado en tu API Gateway

