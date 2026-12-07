import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProductText } from '../wordpress-plugin/motoriii-telegram-product-bot/docs/worker.js';

test('accepts a product name as the only field', () => {
  assert.deepEqual(parseProductText('اسم محصول: چراغ جلو پژو ۲۰۶'), {
    name: 'چراغ جلو پژو 206',
    category: '',
    price: '',
    description: '',
  });
});

test('accepts optional fields in the documented Persian format', () => {
  assert.deepEqual(parseProductText([
    'اسم: چراغ جلو پژو ۲۰۶',
    'دسته‌بندی: چراغ خودرو',
    'قیمت: ۲۵۰۰۰۰۰',
    'توضیحات: چراغ جلو با کیفیت بالا',
  ].join('\n')), {
    name: 'چراغ جلو پژو 206',
    category: 'چراغ خودرو',
    price: '2500000',
    description: 'چراغ جلو با کیفیت بالا',
  });
});

test('accepts English field labels and multi-line descriptions', () => {
  assert.deepEqual(parseProductText([
    'Price: 125000',
    'Category: Lighting',
    'Product name: LED lamp',
    'Description: First line',
    'Second line',
  ].join('\n')), {
    name: 'LED lamp',
    category: 'Lighting',
    price: '125000',
    description: 'First line\nSecond line',
  });
});

test('returns an empty name for empty input', () => {
  assert.equal(parseProductText('   ').name, '');
});

test('uses the first unlabelled line as the product name', () => {
  assert.deepEqual(parseProductText('چراغ جلو پژو ۲۰۶\nقیمت: ۴۵۰۰۰۰'), {
    name: 'چراغ جلو پژو 206',
    category: '',
    price: '450000',
    description: '',
  });
});
