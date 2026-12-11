"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
type SignupPopupProps = {
  countryCode: string
}

/** True when a customer session exists; checked in the browser so the
 * home page doesn't need a per-request customer lookup on the server. */
async function isCustomerLoggedIn() {
  try {
    const res = await fetch("/api/customers/me", { cache: "no-store" })
    if (!res.ok) return false
    const { customer } = await res.json()
    return !!customer
  } catch {
    return false
  }
}

const SignupPopup: React.FC<SignupPopupProps> = ({ countryCode }) => {
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Show popup after 15 seconds on the page, only to logged-out visitors
    let cancelled = false
    const timer = setTimeout(async () => {
      if (!cancelled && !(await isCustomerLoggedIn()) && !cancelled) {
        setIsOpen(true)
      }
    }, 15000)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [])

  const closeModal = () => {
    setIsOpen(false)
  }

  const goToRegister = () => {
    // Set a session storage item to indicate we want to show the register view
    sessionStorage.setItem('showRegisterView', 'true')
    router.push(`/${countryCode}/account`)
    closeModal()
  }

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${isOpen ? 'visible' : 'invisible'}`}>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black bg-opacity-70 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0'}`} 
        onClick={closeModal}
      />
      
      {/* Modal content */}
      <div className={`relative z-10 w-full md:w-3/4 lg:w-1/2 xl:w-2/5 max-h-[90vh] md:max-h-[80vh] lg:max-h-[70vh] overflow-auto transform transition-all ${isOpen ? 'scale-100' : 'scale-95'}`}>
        {/* Close button in top-right corner */}
        <button 
          onClick={closeModal}
          className="absolute top-3 right-3 z-10 p-1 bg-black bg-opacity-40 hover:bg-opacity-60 text-white rounded-full transition-all"
          aria-label="Close"
        >
          <span className="block p-1">×</span>
        </button>

        {/* Clickable image that leads to registration */}
        <div className="cursor-pointer" onClick={goToRegister}>
          {/* Only load the image once the popup opens (15s after landing) */}
          {isOpen && (
            <Image
              src="/banner.png"
              alt="Welcome to NG Soccer Gloves"
              width={1000}
              height={1000}
              sizes="(max-width: 768px) 90vw, 600px"
              className="w-full h-auto max-h-[80vh]"
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default SignupPopup 