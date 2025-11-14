# Ejemplos de CORS para Lambdas de AWS

## 🔧 Solución: Agregar Headers CORS en las Lambdas

Si no puedes configurar CORS en API Gateway, puedes agregar los headers directamente en las respuestas de tus Lambdas.

## 📝 Ejemplo para Lambda (Node.js/TypeScript)

### Estructura básica:

```typescript
// Helper para headers CORS
const getCorsHeaders = () => ({
  'Access-Control-Allow-Origin': 'https://rapiserv-792e0.web.app',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Credentials': 'true'
});

// Handler principal
export const handler = async (event: any) => {
  const corsHeaders = getCorsHeaders();
  
  // Manejar preflight (OPTIONS)
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ''
    };
  }
  
  try {
    // Tu lógica aquí
    const data = await tuLogica();
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify(data)
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: error.message })
    };
  }
};
```

### Ejemplo completo para Products Lambda:

```typescript
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

const getCorsHeaders = () => ({
  'Access-Control-Allow-Origin': 'https://rapiserv-792e0.web.app',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Credentials': 'true'
});

export const handler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const corsHeaders = getCorsHeaders();
  
  // Manejar preflight (OPTIONS)
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: ''
    };
  }
  
  try {
    // Tu lógica para obtener productos
    const products = await getProductsFromDatabase();
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify(products)
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ 
        error: error.message || 'Error interno del servidor' 
      })
    };
  }
};
```

## 🐍 Ejemplo para Lambda (Python)

```python
import json

def get_cors_headers():
    return {
        'Access-Control-Allow-Origin': 'https://rapiserv-792e0.web.app',
        'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Credentials': 'true'
    }

def lambda_handler(event, context):
    cors_headers = get_cors_headers()
    
    # Manejar preflight (OPTIONS)
    if event['httpMethod'] == 'OPTIONS':
        return {
            'statusCode': 200,
            'headers': cors_headers,
            'body': ''
        }
    
    try:
        # Tu lógica aquí
        products = get_products_from_database()
        
        return {
            'statusCode': 200,
            'headers': cors_headers,
            'body': json.dumps(products)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': cors_headers,
            'body': json.dumps({'error': str(e)})
        }
```

## 🔧 Configurar CORS en API Gateway (Recomendado)

### Pasos en AWS Console:

1. **Ve a API Gateway Console**:
   - https://console.aws.amazon.com/apigateway
   - Selecciona tu API

2. **Para cada recurso** (`/api/products`, `/api/auth`, etc.):
   - Selecciona el recurso
   - Haz clic en "Actions" → **"Enable CORS"**
   - Configura:
     - **Access-Control-Allow-Origin**: `https://rapiserv-792e0.web.app`
     - **Access-Control-Allow-Headers**: `Content-Type,Authorization,X-Amz-Date,X-Api-Key,X-Amz-Security-Token`
     - **Access-Control-Allow-Methods**: `GET,POST,PUT,DELETE,OPTIONS`
   - Haz clic en **"Enable CORS and replace existing CORS headers"**

3. **⚠️ CRÍTICO: Deploy la API**:
   - "Actions" → **"Deploy API"**
   - Stage: `dev`
   - Haz clic en **"Deploy"**

## 📋 Checklist

- [ ] Agregar headers CORS en todas las respuestas de las Lambdas
- [ ] Manejar requests OPTIONS (preflight) en las Lambdas
- [ ] O configurar CORS en API Gateway y hacer Deploy
- [ ] Verificar que ambos dominios estén permitidos: `web.app` y `firebaseapp.com`

## ✅ Verificar después de configurar

```bash
curl -X OPTIONS https://qwu6iehn9d.execute-api.us-east-1.amazonaws.com/dev/api/products \
  -H "Origin: https://rapiserv-792e0.web.app" \
  -H "Access-Control-Request-Method: GET" \
  -v
```

Deberías ver `Access-Control-Allow-Origin` en la respuesta.

