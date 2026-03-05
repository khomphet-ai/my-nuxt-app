// plugins/google-signin.client.ts
import GoogleSignIn from 'vue3-google-signin'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(GoogleSignIn, {
    // วาง ID ตรงๆ ในนี้เลยเพื่อทดสอบ
    clientId: '750473802948-dhthv6qsf04c213fjv7a8imbhoo7dg3o.apps.googleusercontent.com',
  })
})