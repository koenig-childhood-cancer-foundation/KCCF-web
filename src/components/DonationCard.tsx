"use client"

import { useState, useRef, useEffect } from 'react'

type DonationProvider = 'zeffy' | 'givelively'

// GiveLively widget component that loads the donation form via script
// Uses a ref callback to create a container that React won't try to manage
function GiveLivelyWidgetCard() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const widgetContainerRef = useRef<HTMLDivElement | null>(null)
  const scriptRef = useRef<HTMLScriptElement | null>(null)
  
  useEffect(() => {
    if (!wrapperRef.current) return
    
    // Create the widget container manually (outside React's control)
    // Must use id="give-lively-widget" as the GiveLively script looks for this specific ID
    const widgetContainer = document.createElement('div')
    widgetContainer.id = 'give-lively-widget'
    widgetContainer.className = 'gl-simple-donation-widget'
    wrapperRef.current.appendChild(widgetContainer)
    widgetContainerRef.current = widgetContainer
    
    // Create and load the GiveLively script
    const gl = document.createElement('script')
    gl.src = 'https://secure.givelively.org/widgets/simple_donation/koenig-childhood-cancer-foundation.js?show_suggested_amount_buttons=true&show_in_honor_of=true&address_required=false&suggested_donation_amounts[]=25&suggested_donation_amounts[]=50&suggested_donation_amounts[]=100&suggested_donation_amounts[]=250'
    scriptRef.current = gl
    document.head.appendChild(gl)
    
    return () => {
      // Clean up GiveLively modal element from body
      const glModal = document.getElementById('gl-widget-modal')
      if (glModal) {
        glModal.remove()
      }
      
      // Clean up any other GiveLively elements added to body
      document.querySelectorAll('body > .gl-modal').forEach(el => el.remove())
      
      // Clean up script from head
      if (scriptRef.current) {
        scriptRef.current.remove()
        scriptRef.current = null
      }
      
      // Clean up our manually created widget container from wrapper
      if (widgetContainerRef.current && wrapperRef.current) {
        // Clear the widget container's content first
        widgetContainerRef.current.innerHTML = ''
        // Then remove the container from wrapper
        if (wrapperRef.current.contains(widgetContainerRef.current)) {
          wrapperRef.current.removeChild(widgetContainerRef.current)
        }
        widgetContainerRef.current = null
      }
    }
  }, [])
  
  return (
    <div 
      ref={wrapperRef}
      className="h-full min-h-0 overflow-auto p-4 bg-white dark:bg-gray-800 rounded-b-2xl"
    >
      {/* GiveLively widget container is created via DOM API, not React */}
    </div>
  )
}

export default function DonationCard() {
  // Zeffy (no fees) shows first; GiveLively is a one-tap switch for PayPal and Venmo
  const [selectedProvider, setSelectedProvider] = useState<DonationProvider>('zeffy')
  // Start the Zeffy form after the page's own photos have loaded, so the top photo
  // isn't slowed down by the form downloading at the same time
  const [pageLoaded, setPageLoaded] = useState(false)
  // Year-end note: shown until midnight New York time on Dec 31, 2026 (05:00 UTC Jan 1)
  const [showYearEnd, setShowYearEnd] = useState(false)
  // If the Zeffy form is slow, offer other ways to give after a few seconds
  const [slowForm, setSlowForm] = useState(false)

  useEffect(() => {
    setShowYearEnd(Date.now() < Date.UTC(2027, 0, 1, 5))
    const t = window.setTimeout(() => setSlowForm(true), 8000)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (document.readyState === 'complete') {
      setPageLoaded(true)
      return
    }
    const onLoad = () => setPageLoaded(true)
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])
  const switchLinkClass =
    'inline-flex items-center gap-1 px-6 py-2.5 whitespace-nowrap rounded-full border-2 border-white text-white font-bold hover:bg-white/10 transition-colors cursor-pointer'

  return (
    <div className="w-full flex flex-col min-h-0 h-[calc(66vh-8rem)] md:h-[calc(85vh-6rem)] bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="flex-shrink-0">
        <div className={`flex flex-col items-center justify-center ${showYearEnd ? 'px-6 py-3' : 'p-6'} border-b border-gray-200 dark:border-gray-700`}>
          <h1 className="text-2xl font-bold text-center leading-tight text-violet-600 dark:text-saffron-400">
            Help Children Beat Cancer.
          </h1>
          {showYearEnd && (
            <p className="mt-1 text-center text-sm font-semibold text-violet-700 dark:text-saffron-300">
              Give by December 31 for a 2026 tax receipt.
            </p>
          )}
        </div>
      </div>

      <div className="relative flex-1 min-h-0">
        {selectedProvider === 'zeffy' ? (
          <>
            {/* Shown behind the form until Zeffy finishes loading */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-gray-500 dark:text-gray-400" aria-hidden="true">
              <div className="w-8 h-8 rounded-full border-4 border-[#DAB87E] border-t-violet-600 animate-spin" />
              <p className="text-sm">Loading the secure donation form&hellip;</p>
              {slowForm && (
                <p className="text-sm px-6 text-center">
                  Taking a while? Use the PayPal or Venmo button below, or email join@thekccf.org.
                </p>
              )}
            </div>
            {pageLoaded && (
              <iframe
                className="relative block w-full h-full max-w-full border-0"
                src="https://www.zeffy.com/embed/donation-form/donate-to-make-a-difference-18649"
                title="Zeffy donation form"
                scrolling="yes"
                allow="payment"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                style={{
                  WebkitOverflowScrolling: 'touch',
                  overflow: 'auto',
                }}
              />
            )}
          </>
        ) : (
          <GiveLivelyWidgetCard />
        )}
      </div>

      <div className="flex-shrink-0 px-5 py-4 bg-violet-600 dark:bg-violet-800 text-center">
        {selectedProvider === 'zeffy' ? (
          <>
            <button type="button" onClick={() => setSelectedProvider('givelively')} className={switchLinkClass}>
              Or give with PayPal or Venmo &rarr;
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setSelectedProvider('zeffy')} className={switchLinkClass}>
            &larr; Back to card or bank transfer (no fees)
          </button>
        )}
      </div>
    </div>
  )
}
