import { sendEmail } from './email.config'
import { User } from '../interfaces/user.interface'
import { VERIFICATIONEMAILTEMP } from './emailTemplate'
import { userVerificationCodeTemplate, userVerifiedTemplate, urlCreatedTemplate } from './email.templates'


export const sendVerificationEmail =async(email, token) =>{

    const year = new Date().getFullYear()
 // console.log("year", year)
  console.log("token", token)
  const data = {
    email,
    emailType: "Verification Email",
    subject: "Verify your email",
    template: userVerificationCodeTemplate(token)
  }
  
  const result = await sendEmail(data)

    if(result.error){
      return ({message: "Failed to send verification email", error: result.error})

    }
    console.log("veeification email sent successfully")
  console.log("email result", result)
  return ({ message: "verification email sent successfully", data: result.data})
  
    
  
  
}


export const sendUserVerifiedEmail =async(email) =>{

    
  const data = {
    email,
    subject: "Your account is verified",
    template: userVerifiedTemplate()
  }
  
  const result = await sendEmail(data)

    if(result.error){
      return ({message: "Failed to send  email", error: result.error})

    }
    console.log(" email sent successfully")
  console.log("email result", result)
  return ({ message: " email sent successfully", data: result.data})
  
    
  
  
}


export const sendUrlCreatedEmail =async(
  email, 
  shortUrl, 
  originalUrl,
  createdAt) =>{

    
  const data = {
    email,
    subject: "New short link created",
    template: urlCreatedTemplate( shortUrl, originalUrl, createdAt
    )
  }
  
  const result = await sendEmail(data)

    if(result.error){
      return ({message: "Failed to send  email", error: result.error})

    }
    console.log(" email sent successfully")
  console.log("email result", result)
  return ({ message: " email sent successfully", data: result.data})
  
    
  
  
}

