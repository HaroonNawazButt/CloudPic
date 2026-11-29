import 'aws-amplify/auth/enable-oauth-listener'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Amplify } from 'aws-amplify'

import './index.css'
import App from './App.jsx'

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: 'ap-south-1_TWLxE3MjU',
      userPoolClientId: '5f4111esifltrgvttmfglrv75n',

      loginWith: {
        oauth: {
          domain: 'ap-south-1twlxe3mju.auth.ap-south-1.amazoncognito.com',
          scopes: ['openid', 'email', 'profile'],
          redirectSignIn: [
            'http://localhost:5173/',
            'https://main.d32p8oo9kcjjnd.amplifyapp.com/',
          ],

          redirectSignOut: [
            'http://localhost:5173/login',
            'https://main.d32p8oo9kcjjnd.amplifyapp.com/login',
          ],
          responseType: 'code',
        },
      },
    },
  },

  API: {
    GraphQL: {
      endpoint:
        'https://ac36b2v7lfgmfk5b5ctt3egn6e.appsync-api.ap-south-1.amazonaws.com/graphql',
      region: 'ap-south-1',
      defaultAuthMode: 'userPool',
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
