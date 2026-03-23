import { PopupService, PopupButton } from './popup/popup.service';

constructor(private popup: PopupService) {}

ngOnInit() {
  // Simple success
  this.popup.success('Your account has been created successfully!');

  // Success with custom header
  this.popup.success('Operation completed', 'Great Job!');

  // Info
  this.popup.info('Please check your email for verification.');

  // Warning with default Proceed/Cancel
  this.popup.warn('This will delete all items. Continue?');

  // Error
  this.popup.error('Failed to save changes. Please try again.');

  // Custom buttons example
  const buttons: PopupButton[] = [
    {
      text: 'Delete',
      handler: () => {
        console.log('Deleting...');
        this.popup.close();
      },
      class: 'inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-500 sm:ml-3 sm:w-auto'
    },
    {
      text: 'Cancel',
      handler: () => this.popup.close(),
      class: 'mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 ring-1 ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-300 sm:mt-0 sm:w-auto'
    }
  ];

  this.popup.warn('Are you sure you want to delete this item?', 'Confirm Delete', buttons);

  // Fully custom popup (no default icon/buttons)
  this.popup.custom({
    header: 'Custom Title',
    content: 'This is a fully custom popup.',
    buttons: [
      {
        text: 'Action 1',
        handler: () => console.log('Action 1'),
        class: 'bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-md'
      }
    ],
    iconSvgPath: 'M12 2L2 7v10l10 5 10-5V7l-10-5z', // example path
    iconBgClass: 'bg-purple-100 dark:bg-purple-900/20',
    iconTextClass: 'text-purple-600 dark:text-purple-400'
  });
}