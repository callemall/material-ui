import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import Menu2 from '@mui/material/Unstable_Menu2';
import Menu2Item from '@mui/material/Unstable_Menu2Item';
import Menu2Popup from '@mui/material/Unstable_Menu2Popup';
import Menu2Trigger from '@mui/material/Unstable_Menu2Trigger';

export default function ModalOutsideClick() {
  const [open, setOpen] = React.useState(false);

  return (
    <React.Fragment>
      <button type="button" onClick={() => setOpen(true)}>
        Open dialog
      </button>
      <Menu2>
        <Menu2Trigger render={<button type="button">Open menu</button>} />
        <Menu2Popup transitionDuration={0}>
          <Menu2Item>Item</Menu2Item>
        </Menu2Popup>
      </Menu2>
      <Dialog open={open} transitionDuration={0} aria-label="Dialog">
        <button type="button" onClick={() => setOpen(false)}>
          Close dialog
        </button>
      </Dialog>
    </React.Fragment>
  );
}
