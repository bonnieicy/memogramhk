// js/hk-address.js - Hong Kong Address Data for SF Express

// ============================
// HONG KONG ADDRESS DATA
// ============================

const HK_ADDRESS_DATA = {
    // All regions and their districts (from your Excel)
    regions: {
        'Hong_Kong': {
            label: 'Hong Kong Island',
            districts: [
                'Central and Western',
                'Eastern',
                'Southern',
                'Wan Chai'
            ]
        },
        'Kowloon': {
            label: 'Kowloon',
            districts: [
                'Kowloon City',
                'Kwun Tong',
                'Sham Shui Po',
                'Wong Tai Sin',
                'Yau Tsim Mong'
            ]
        },
        'New_Territories': {
            label: 'New Territories',
            districts: [
                'Islands',
                'Kwai Tsing',
                'North',
                'Sai Kung',
                'Sha Tin',
                'Tai Po',
                'Tsuen Wan',
                'Tuen Mun',
                'Yuen Long'
            ]
        }
    },
    
    // Detailed district to sub-district mapping (from your Excel)
    subDistricts: {
        'Central and Western': [
            'Admiralty', 'Arthur Edward Kennedy', 'Central', 'Lugard Road',
            'Mid-levels', 'Sai Wan', 'Sai Ying Pun', 'Sheung Wan', 'The Peak'
        ],
        'Eastern': [
            'Chai Wan', 'Fortress Hill', 'Heng Fa Chuen', 'North Point',
            'Quarry Bay', 'Sai Wan Ho', 'Shau Kei Wan', 'Siu Sai Wan',
            'Tai Koo', 'Taikoo Shing', 'Tin Hau'
        ],
        'Southern': [
            'Aberdeen', 'Ap Lei Chau', 'Chung Hom Kok', 'Deep Water Bay',
            'Pok Fu Lam', 'Repulse Bay', 'Shek O', 'Stanley', 'Tai Tam',
            'Wah Fu', 'Wong Chuk Hang'
        ],
        'Wan Chai': [
            'Causeway Bay', 'Happy Valley', 'Hong Kong Convention and Exhibition Centre',
            'Tai Hang', 'Wan Chai'
        ],
        'Kowloon City': [
            'Ho Man Tin', 'Kai Tak', 'Kowloon Tong', 'Ma Tau Wai',
            'To Kwa Wan', 'Whampoa'
        ],
        'Kwun Tong': [
            'Kowloon Bay', 'Kwun Tong', 'Lam Tin', 'Ngau Tau Kok',
            'Sau Mau Ping', 'Shun Lee', 'Yau Tong'
        ],
        'Sham Shui Po': [
            'Cheung Sha Wan', 'Lai Chi Kok', 'Mei Foo', 'Nam Cheong',
            'Sham Shui Po', 'Shek Kip Mei'
        ],
        'Wong Tai Sin': [
            'Choi Hung', 'Diamond Hill', 'Lok Fu', 'Ngau Chi Wan',
            'San Po Kong', 'Tsz Wan Shan', 'Wang Tau Hom', 'Wong Tai Sin'
        ],
        'Yau Tsim Mong': [
            'Austin', 'Jordan', 'Mong Kok', 'Prince Edward',
            'Tai Kok Tsui', 'Tsim Sha Tsui', 'Yau Ma Tei'
        ],
        'Islands': [
            'Cheung Chau', 'Lamma Island', 'Lantau Island', 'Ma Wan',
            'Mui Wo', 'Peng Chau', 'Tai O', 'Tung Chung'
        ],
        'Kwai Tsing': [
            'Kwai Chung', 'Kwai Fong', 'Kwai Hing',
            'Kwai Tsing Container Terminals', 'Lai King', 'Tsing Yi'
        ],
        'North': [
            'Fanling', 'Sheung Shui', 'Sha Tau Kok', 'Ta Kwu Ling'
        ],
        'Sai Kung': [
            'Clearwater Bay', 'Hang Hau', 'LOHAS Park', 'Po Lam',
            'Sai Kung', 'Tiu Keng Leng', 'Tseung Kwan O'
        ],
        'Sha Tin': [
            'Fo Tan', 'Kau To Shan', 'Ma Liu Shui', 'Ma On Shan',
            'Sha Tin', 'Shek Mun', 'Siu Lek Yuen', 'Tai Wai', 'Wo Che'
        ],
        'Tai Po': [
            'Tai Po', 'Tai Wo', 'Tai Po Waterfront'
        ],
        'Tsuen Wan': [
            'Sham Tseng', 'Tai Wo Hau', 'Ting Kau', 'Tsuen Wan'
        ],
        'Tuen Mun': [
            'Lam Tei', 'Lung Kwu Tan', 'San Hui', 'Siu Lam',
            'So Kwun Wat', 'Tai Lam', 'Tuen Mun', 'Tuen Mun River Trade Terminal'
        ],
        'Yuen Long': [
            'Ha Tsuen', 'Hung Shui Kiu', 'Kam Tin', 'Kam Sheung Road',
            'Lau Fau Shan', 'Lok Ma Chau', 'Mai Po', 'Ngau Tam Mei',
            'Pat Heung', 'Ping Shan', 'San Tin', 'Shek Kong',
            'Tai Tong', 'Tin Shui Wai', 'Yuen Long'
        ]
    }
};

// ============================
// ADDRESS HELPER FUNCTIONS
// ============================

/**
 * Get all regions
 */
function getRegions() {
    return Object.keys(HK_ADDRESS_DATA.regions).map(key => ({
        id: key,
        label: HK_ADDRESS_DATA.regions[key].label,
        districts: HK_ADDRESS_DATA.regions[key].districts
    }));
}

/**
 * Get districts for a specific region
 */
function getDistrictsForRegion(regionId) {
    const region = HK_ADDRESS_DATA.regions[regionId];
    if (!region) return [];
    return region.districts;
}

/**
 * Get sub-districts for a specific district
 */
function getSubDistrictsForDistrict(district) {
    return HK_ADDRESS_DATA.subDistricts[district] || [];
}

/**
 * Validate if address is valid (for SF Express)
 */
function validateHKAddress(addressData) {
    const errors = [];
    
    // Required fields
    if (!addressData.name || addressData.name.trim().length === 0) {
        errors.push('Name is required');
    }
    
    if (!addressData.region) {
        errors.push('Region is required');
    }
    
    if (!addressData.district) {
        errors.push('District is required');
    }
    
    if (!addressData.address || addressData.address.trim().length === 0) {
        errors.push('Address is required');
    }
    
    if (addressData.address && addressData.address.length > 100) {
        errors.push('Address must be less than 100 characters');
    }
    
    if (!addressData.mobile) {
        errors.push('Mobile number is required');
    } else if (!/^\d{8}$/.test(addressData.mobile.replace(/\s/g, ''))) {
        errors.push('Mobile number must be 8 digits');
    }
    
    return {
        valid: errors.length === 0,
        errors: errors
    };
}

/**
 * Format address for SF Express API
 */
function formatAddressForSF(addressData) {
    return {
        name: addressData.name,
        company: addressData.company || '',
        city: 'Hong_Kong',
        region: addressData.region,
        district: addressData.district,
        address: addressData.address,
        mobileAreaCode: addressData.mobileAreaCode || '852',
        mobile: addressData.mobile,
        fixedAreaCode: addressData.fixedAreaCode || '',
        fixedNumber: addressData.fixedNumber || ''
    };
}

/**
 * Get display address string
 */
function getDisplayAddress(addressData) {
    const parts = [];
    if (addressData.name) parts.push(addressData.name);
    if (addressData.company) parts.push(addressData.company);
    if (addressData.address) parts.push(addressData.address);
    if (addressData.district) parts.push(addressData.district);
    if (addressData.region) parts.push(addressData.region);
    return parts.join(', ');
}

// ============================
// EXPORT
// ============================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        HK_ADDRESS_DATA,
        getRegions,
        getDistrictsForRegion,
        getSubDistrictsForDistrict,
        validateHKAddress,
        formatAddressForSF,
        getDisplayAddress
    };
}

if (typeof window !== 'undefined') {
    window.HKAddress = {
        HK_ADDRESS_DATA,
        getRegions,
        getDistrictsForRegion,
        getSubDistrictsForDistrict,
        validateHKAddress,
        formatAddressForSF,
        getDisplayAddress
    };
}

console.log('Hong Kong Address Data loaded successfully!');