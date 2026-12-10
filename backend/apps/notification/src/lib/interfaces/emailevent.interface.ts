

export interface UserCreatedEvent {
  email: string
  userId: string
  token: string
  username: string
  eventType: string
  eventId: string  
}

export interface UserVerified {
  email: string
  userId: string
  username: string
  eventType: string
  eventId: string 
}

export interface UrlCreatedEvent {

  eventId: string
  eventType: string
  data: {
    urlId: string
    shortCode: string
    originalUrl: string
    userId: string
    email: string
    expiresAt: Date
    createdAt: Date
  },
}

export interface UrlClickedEvent {
  
  eventId: string
  eventType: string
      data: {
        urlId: string
        email: string 
        shortCode: string
        originalUrl: string
        userId: string
        totalClicks: number
        metadata: {
          ipAddress: string
          country: string
          state: string
          city: string
          browser: string 
          operatingSystem: string 
          deviceType: string
          userAgent: string
          referer: string
          clickedAt: string
        },
      },
}


export interface UrlUpdatedEvent {
  eventId: string
  eventType: string
    data: {
      urlId: string
      shortCode: string 
      originalUrl: string 
      userId: string 
      email: string 
    }
}