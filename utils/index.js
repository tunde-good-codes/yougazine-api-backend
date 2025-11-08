const axios = require('axios');
var pdf = require('pdf-creator-node');

const crypto = require('crypto');
const fs = require('fs');

function timeDiffFunc(otpCreatedAt, timeLimitInMinutes) {
  const currentTime = new Date();
  const otpTime = new Date(otpCreatedAt);

  // Calculate the difference in milliseconds
  const timeDifference = currentTime - otpTime;

  // Convert to minutes
  const timeDifferenceInMinutes = timeDifference / (1000 * 60);

  // Check if the difference is greater than the provided time limit
  return timeDifferenceInMinutes > timeLimitInMinutes;
}

// Function to generate random strings
function generateRandomString(length) {
  const charset =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+[]{}|;:,.<>?'; // Adjust the charset as needed
  let result = '';
  const bytes = crypto.randomBytes(length);

  for (let i = 0; i < length; i++) {
    result += charset[bytes[i] % charset.length];
  }

  return result;
}

function generateComplexPassword() {
  const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*?';

  // Ensure at least one of each type
  const getRandomChar = chars =>
    chars[Math.floor(Math.random() * chars.length)];

  let password = '';
  password += getRandomChar(uppercaseChars);
  password += getRandomChar(lowercaseChars);
  password += getRandomChar(numbers);
  password += getRandomChar(specialChars);

  // Fill the remaining characters randomly with any type
  const allChars = uppercaseChars + lowercaseChars + numbers + specialChars;
  const remainingLength = 8 - password.length;

  for (let i = 0; i < remainingLength; i++) {
    password += getRandomChar(allChars);
  }

  // Shuffle the password to ensure randomness
  password = password
    .split('')
    .sort(() => 0.5 - Math.random())
    .join('');

  return password;
}

function isPasswordComplex(password) {
  const hasUppercase = /[A-Z]/;
  const hasLowercase = /[a-z]/;
  const hasNumber = /\d/;
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/;
  const minLength = 8;

  if (
    password.length >= minLength &&
    hasUppercase.test(password) &&
    hasLowercase.test(password) &&
    hasNumber.test(password) &&
    hasSpecialChar.test(password)
  ) {
    return true;
  }

  return false;
}

async function getLocationFromPostalCode(postalCode) {
  const apiKey = process.env.HERE_API_KEY;
  const url = `https://geocode.search.hereapi.com/v1/geocode`;
  try {
    const response = await axios.get(url, {
      params: {
        q: postalCode,
        apiKey: apiKey
      }
    });

    const data = response.data;

    if (data.items.length > 0) {
      let lat = 0;
      let lng = 0;
      let address = {};
      for (let i = 0; i < data.items.length; i++) {
        const item = data.items[i];
        if (
          item.address.countryCode === 'USA' ||
          item.address.countryCode === 'CAN'
        ) {
          lat = item.position.lat;
          lng = item.position.lng;
          address = item.address;
          break;
        }
      }

      if (lat === 0 && lng === 0) {
        return null;
      }
      return { lat, lng, ...address };
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching location:', error);
    return null;
  }
}

function getXmlRequestCreateShipment(serviceCode, weight) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<non-contract-shipment xmlns="http://www.canadapost.ca/ws/ncshipment-v4">
  <requested-shipping-point>L0R2H0</requested-shipping-point>
  <delivery-spec>
    <service-code>${serviceCode}</service-code>
    <sender>
      <company>Yougazine</company>
      <contact-phone>1 (647) 961-6285</contact-phone>
        <address-details>
        <address-line-1>101 BURKE</address-line-1>
        <city>WATERDOWN</city>
        <prov-state>ON</prov-state>
        <postal-zip-code>L8B0T8</postal-zip-code>
      </address-details>
    </sender>
    <destination>
      <name>FREDRICK EMMANUEL</name>      
      <company>ACME Corp</company>
      <address-details>
        <address-line-1>188 Palomino drive</address-line-1>
        <city>Kanata</city>
        <prov-state>ON</prov-state>
        <country-code>CA</country-code>
        <postal-zip-code>K2M1P2</postal-zip-code>
      </address-details>
    </destination>
     <options>
      <option>
        <option-code>DC</option-code>
      </option>
    </options>
    <parcel-characteristics>
      <weight>${weight}</weight>
      <dimensions>
        <length>40.6</length>
        <width>25.4</width>
        <height>30.5</height>
      </dimensions>
    </parcel-characteristics>
    <preferences>
      <show-packing-instructions>true</show-packing-instructions>
    </preferences>
    <references>
      <customer-ref-1>IdOfTheProject</customer-ref-1>
      <customer-ref-2>PriceOfTheProject</customer-ref-2>
    </references>
  </delivery-spec>
</non-contract-shipment>`;
}

function getUSAXmlRequestCreateShipment(
  serviceCode,
  weight,
  unitWeight,
  unitValue
) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<non-contract-shipment xmlns="http://www.canadapost.ca/ws/ncshipment-v4">
  <requested-shipping-point>L0R2H0</requested-shipping-point>
  <delivery-spec>
    <service-code>${serviceCode}</service-code>
    <sender>
      <company>Yougazine</company>
      <contact-phone>1 (647) 961-6285</contact-phone>
        <address-details>
        <address-line-1>101 BURKE</address-line-1>
        <city>WATERDOWN</city>
        <prov-state>ON</prov-state>
        <postal-zip-code>L8B0T8</postal-zip-code>
      </address-details>
    </sender>
    <destination>
      <name>FREDRICK EMMANUEL</name>      
      <company>ACME Corp</company>
      <client-voice-number>1 (647) 961-6285</client-voice-number>
      <address-details>
        <address-line-1>2518 chelmsford drive</address-line-1>
        <city>Crofton</city>
        <prov-state>MD</prov-state>
        <country-code>US</country-code>
        <postal-zip-code>21114</postal-zip-code>
      </address-details>
    </destination>
     <options>
      <option>
        <option-code>DC</option-code>
      </option>
      <option>
        <option-code>RASE</option-code>
      </option>
    </options>
    <parcel-characteristics>
      <weight>${weight}</weight>
      <dimensions>
        <length>40.6</length>
        <width>25.4</width>
        <height>30.5</height>
      </dimensions>
    </parcel-characteristics>
    
    <preferences>
      <show-packing-instructions>true</show-packing-instructions>
    </preferences>
    <references>
      <customer-ref-1>IdOfTheProject</customer-ref-1>
      <customer-ref-2>PriceOfTheProject</customer-ref-2>
    </references>
    <customs>
      <currency>CAD</currency>
      <reason-for-export>SOG</reason-for-export>
      <sku-list>
        <item>
          <customs-description>Sales of Magazine</customs-description>
          <country-of-origin>CA</country-of-origin>
          <province-of-origin>ON</province-of-origin>
          <unit-weight>${unitWeight}</unit-weight>
          <customs-value-per-unit>1100.95</customs-value-per-unit>
          <customs-number-of-units>${unitValue}</customs-number-of-units>
        </item>
      </sku-list>
    </customs>
  </delivery-spec>
</non-contract-shipment>`;
}

function getXmlRequestQuickEstimate(
  countryCode,
  postalCode,
  weight,
  mailedBy,
  originPostalCode
) {
  return `<?xml version="1.0" encoding="UTF-8"?>
          <mailing-scenario xmlns="http://www.canadapost.ca/ws/ship/rate-v4">
              <customer-number>${mailedBy}</customer-number>
              <parcel-characteristics>
                <weight>${weight}</weight>
              </parcel-characteristics>
              <origin-postal-code>${originPostalCode}</origin-postal-code>
              <destination>
              ${
                countryCode === 'CAN'
                  ? `
                <domestic>
                  <postal-code>${postalCode}</postal-code>
                </domestic>`
                  : `<united-states>
                       <zip-code>${postalCode}</zip-code>
                     </united-states>`
              }
              
              </destination>
            </mailing-scenario>`;
}

function calculateMagazineWeight(numCopies, numPages, paperSize) {
  // Variables to hold width and height in meters
  const paperWeightGsm = 80; // Paper weight in grams per square meter

  // Set dimensions based on paper size
  switch (paperSize.toLowerCase()) {
    case 'a5':
      widthMeters = 0.148; // A4 width in meters (21.0 cm)
      heightMeters = 0.21; // A4 height in meters (29.7 cm)
      break;
    case '7.8 x 7.8':
      widthMeters = 7.8 * 0.0254; // converting from inches to meters
      heightMeters = 7.8 * 0.0254; // converting from inches to meters
      break;
    case '8.5 x 11':
      widthMeters = 8 * 0.0254; // converting from inches to meters
      heightMeters = 11 * 0.0254; // converting from inches to meters
      break;
    default:
      throw new Error(
        'Invalid paper size. Accepted sizes are "A5", "7.8x7.8", and "8x11".'
      );
  }

  // Calculate the area of the magazine in square meters
  const areaM2 = widthMeters * heightMeters;

  // Calculate the weight of a single page in grams
  const weightPerPage = areaM2 * paperWeightGsm;

  // Calculate the total weight for the specified number of copies
  const totalWeight = numCopies * numPages * weightPerPage;

  // Convert total weight to kilograms
  const totalWeightKg = totalWeight / 1000; // converting grams to kilograms

  return {
    totalWeightKg: totalWeightKg.toFixed(2)
  };
}

const generatePDFfromHTML = async html => {
  const randomNumber = Math.floor(Math.random() * 1000000);
  const filePath = './output/' + randomNumber + '.pdf';
  var options = {
    format: 'A3',
    orientation: 'portrait',
    border: '10mm'
  };

  var document = {
    html: html,
    data: {},
    path: filePath,
    type: ''
  };

  // Create the PDF
  await pdf.create(document, options);

  return fs.readFileSync(filePath);
};

function PageInfo(totalCount, pageSize, pageNumber) {
  const totalPages = Math.ceil(totalCount / pageSize);
  const hasNextPage = parseInt(pageNumber) < totalPages;
  const hasPrevPage = parseInt(pageNumber) > 1;
  const nextPage = hasNextPage ? parseInt(pageNumber) + 1 : null;
  const prevPage = hasPrevPage ? parseInt(pageNumber) - 1 : null;

  return {
    currentPage: parseInt(pageNumber),
    nextPage,
    prevPage,
    totalPages,
    totalCount
  };
}

module.exports = {
  getLocationFromPostalCode,
  getUSAXmlRequestCreateShipment,
  getXmlRequestCreateShipment,
  getXmlRequestQuickEstimate,
  calculateMagazineWeight,
  generateRandomString,
  isPasswordComplex,
  generateComplexPassword,
  timeDiffFunc,
  generatePDFfromHTML,
  PageInfo
};
