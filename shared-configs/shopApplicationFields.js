/**
 * Shop Owner Application Form Fields — Single Source of Truth
 *
 * Both the Web and Mobile apps render this form dynamically from this config.
 * To add a new field to the application form in the future:
 *   1. Add an entry here.
 *   2. Add the corresponding column to the shop_applications table in schema.sql.
 *   That's it — both platforms pick it up automatically.
 *
 * Field types: 'text' | 'phone' | 'email' | 'textarea' | 'image' | 'select'
 */
export const SHOP_APPLICATION_FIELDS = [
  {
    key: 'shop_name',
    label: 'Shop Name',
    placeholder: 'e.g. Momo House, Thakali Kitchen',
    type: 'text',
    required: true,
  },
  {
    key: 'owner_name',
    label: 'Your Full Name',
    placeholder: 'Your legal name',
    type: 'text',
    required: true,
  },
  {
    key: 'phone',
    label: 'Contact Phone Number',
    placeholder: '98XXXXXXXX',
    type: 'phone',
    required: true,
  },
  {
    key: 'address',
    label: 'Shop Address',
    placeholder: 'Street, Tole, District',
    type: 'textarea',
    required: true,
  },
  {
    key: 'shop_image',
    label: 'Photo of Your Shop',
    placeholder: 'Upload a clear photo of your shop front',
    type: 'image',
    required: true,
  },
  // Future fields can be added here:
  // { key: 'pan_number', label: 'PAN Number', type: 'text', required: false },
  // { key: 'food_type', label: 'Food Category', type: 'select', options: ['Nepali', 'Chinese', 'Fast Food'], required: true },
];
