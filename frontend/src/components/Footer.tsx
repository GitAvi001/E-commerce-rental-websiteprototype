'use client';

import Link from 'next/link';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0a2540] text-white">
      {/* Newsletter Section */}
      <div className="bg-[#0d3456] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-semibold mb-2">Before you hit the road...</h3>
            <p className="text-gray-300">
              Sign up for our newsletter to get the latest news, updates and promotions before you set off on your next adventure.
            </p>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
              <input
                type="text"
                placeholder="First name"
                className="w-full md:w-64 px-4 py-3 rounded bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="email"
                placeholder="Email address"
                className="w-full md:w-64 px-4 py-3 rounded bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Zip code (optional)"
                className="w-full md:w-64 px-4 py-3 rounded bg-white text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="w-full md:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded transition-colors">
                Subscribe
              </button>
            </div>
            <p className="text-xs text-gray-400 text-center mt-4">
              We're updating with our latest deals, inspirations and notifications. You consent to receiving email and/or SMS marketing messages according to our{' '}
              <Link href="/terms" className="underline hover:text-white">
                terms of use
              </Link>
              . You can unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {/* Cloud of Goods Column */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Cloud of Goods</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/about" className="text-gray-300 hover:text-white transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-300 hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/videos" className="text-gray-300 hover:text-white transition-colors">
                  Videos
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="text-gray-300 hover:text-white transition-colors">
                  Reviews
                </Link>
              </li>
              <li>
                <Link href="/coupons" className="text-gray-300 hover:text-white transition-colors">
                  Coupons & Promotions
                </Link>
              </li>
              <li>
                <Link href="/price-list" className="text-gray-300 hover:text-white transition-colors">
                  Price list
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-gray-300 hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/we-hire" className="text-gray-300 hover:text-white transition-colors">
                  We're hiring! 👋
                </Link>
              </li>
              <li>
                <Link href="/shares" className="text-gray-300 hover:text-white transition-colors">
                  Shares
                </Link>
              </li>
              <li>
                <Link href="/how-we-make" className="text-gray-300 hover:text-white transition-colors">
                  How we make things right
                </Link>
              </li>
            </ul>
          </div>

          {/* Locations Column */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Locations</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/locations/cities" className="text-gray-300 hover:text-white transition-colors">
                  Cities
                </Link>
              </li>
              <li>
                <Link href="/locations/neighborhoods" className="text-gray-300 hover:text-white transition-colors">
                  Neighborhoods
                </Link>
              </li>
              <li>
                <Link href="/locations/attractions" className="text-gray-300 hover:text-white transition-colors">
                  Attractions
                </Link>
              </li>
              <li>
                <Link href="/locations/hotels" className="text-gray-300 hover:text-white transition-colors">
                  Hotels
                </Link>
              </li>
              <li>
                <Link href="/locations/experiences" className="text-gray-300 hover:text-white transition-colors">
                  Experiences
                </Link>
              </li>
              <li>
                <Link href="/locations/events" className="text-gray-300 hover:text-white transition-colors">
                  Events
                </Link>
              </li>
              <li>
                <Link href="/locations/outlets" className="text-gray-300 hover:text-white transition-colors">
                  Outlets
                </Link>
              </li>
            </ul>
          </div>

          {/* Browse Rentals Column */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Browse Rentals</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/rentals/scooters" className="text-gray-300 hover:text-white transition-colors">
                  Scooters
                </Link>
              </li>
              <li>
                <Link href="/rentals/wheelchairs" className="text-gray-300 hover:text-white transition-colors">
                  Wheelchairs
                </Link>
              </li>
              <li>
                <Link href="/rentals/strollers" className="text-gray-300 hover:text-white transition-colors">
                  Strollers
                </Link>
              </li>
              <li>
                <Link href="/rentals/sunglasses" className="text-gray-300 hover:text-white transition-colors">
                  Sunglasses
                </Link>
              </li>
              <li>
                <Link href="/rentals/medical-equipment" className="text-gray-300 hover:text-white transition-colors">
                  Medical Equipment
                </Link>
              </li>
              <li>
                <Link href="/rentals/bounce-houses" className="text-gray-300 hover:text-white transition-colors">
                  Bounce houses
                </Link>
              </li>
              <li>
                <Link href="/rentals/camping" className="text-gray-300 hover:text-white transition-colors">
                  Camping
                </Link>
              </li>
              <li>
                <Link href="/rentals/carts" className="text-gray-300 hover:text-white transition-colors">
                  Carts
                </Link>
              </li>
              <li>
                <Link href="/rentals/browse-all" className="text-gray-300 hover:text-white transition-colors">
                  Browse all
                </Link>
              </li>
            </ul>
          </div>

          {/* Earn Money Column */}
          <div>
            <h4 className="font-semibold text-lg mb-4">Earn Money</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/earn/setup" className="text-gray-300 hover:text-white transition-colors">
                  Set up your rental shop
                </Link>
              </li>
              <li>
                <Link href="/earn/affiliate" className="text-gray-300 hover:text-white transition-colors">
                  Become an affiliate
                </Link>
              </li>
              <li>
                <Link href="/earn/start-business" className="text-gray-300 hover:text-white transition-colors">
                  How to start rental business
                </Link>
              </li>
            </ul>

            <h4 className="font-semibold text-lg mb-4 mt-8">Languages</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/lang/es" className="text-gray-300 hover:text-white transition-colors">
                  Español
                </Link>
              </li>
              <li>
                <Link href="/lang/pt" className="text-gray-300 hover:text-white transition-colors">
                  Português
                </Link>
              </li>
              <li>
                <Link href="/lang/fr" className="text-gray-300 hover:text-white transition-colors">
                  Français
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Section */}
        <div className="mt-12 pt-8 border-t border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold text-lg mb-4">Contact</h4>
              <p className="text-gray-300 mb-2">Message us</p>
              <p className="text-gray-300 mb-2">Media inquiries</p>
              <p className="text-gray-300 mb-2">
                <Link href="mailto:hello@cloudofgoods.com" className="hover:text-white transition-colors">
                  hello@cloudofgoods.com
                </Link>
              </p>
              <p className="text-gray-300 mb-4">(407)492-3133</p>
              <p className="text-gray-300 text-sm">
                3739 Coconut Creek Parkway, Suite 1115
                <br />
                Coconut Creek, FL 33066
              </p>
            </div>

            <div className="flex flex-col items-start md:items-end">
              {/* Social Media Icons */}
              <div className="flex gap-4 mb-6">
                <Link
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-white transition-colors"
                  aria-label="Facebook"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </Link>
                <Link
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-white transition-colors"
                  aria-label="Instagram"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z" />
                  </svg>
                </Link>
                <Link
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-white transition-colors"
                  aria-label="Twitter"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </Link>
                <Link
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-300 hover:text-white transition-colors"
                  aria-label="YouTube"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </Link>
              </div>

              {/* Payment Methods */}
              <div className="flex gap-2 flex-wrap">
                <div className="bg-white rounded px-2 py-1">
                  <span className="text-blue-600 font-bold text-sm">VISA</span>
                </div>
                <div className="bg-white rounded px-2 py-1">
                  <span className="text-orange-600 font-bold text-sm">MC</span>
                </div>
                <div className="bg-white rounded px-2 py-1">
                  <span className="text-blue-700 font-bold text-sm">AMEX</span>
                </div>
                <div className="bg-white rounded px-2 py-1">
                  <span className="text-blue-600 font-bold text-sm">PayPal</span>
                </div>
                <div className="bg-white rounded px-2 py-1 flex items-center">
                  <span className="text-xs font-semibold">BBB</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Links */}
        <div className="mt-8 pt-8 border-t border-gray-700">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <div className="flex flex-wrap gap-4 mb-4 md:mb-0">
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms
              </Link>
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy
              </Link>
              <Link href="/rental-agreement" className="hover:text-white transition-colors">
                Rental agreement
              </Link>
              <Link href="/cancellation-policy" className="hover:text-white transition-colors">
                Cancellation policy
              </Link>
              <Link href="/damage-waiver" className="hover:text-white transition-colors">
                Damage waiver policy
              </Link>
            </div>
            <p>© {currentYear} Cloud of Goods Inc. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
