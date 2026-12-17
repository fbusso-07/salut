-- Three gallery photos no longer load from Pexels (found by e2e/audit.spec.ts). Remove them.
update catalog_items set gallery = array_remove(array_remove(array_remove(gallery,
 'https://images.pexels.com/photos/5877/pexels-photo-5877.jpeg'),
 'https://images.pexels.com/photos/39605/pexels-photo-39605.jpeg'),
 'https://images.pexels.com/photos/50674/pexels-photo-50674.jpeg')
where slug in ('sunset-balloon-and-dinner-for-two','malbec-tasting-palermo','wine-and-empanadas-class-for-two');
