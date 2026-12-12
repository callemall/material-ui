import * as React from 'react';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Unstable_Menu2';
import MenuItem from '@mui/material/Unstable_Menu2Item';
import MenuPopup from '@mui/material/Unstable_Menu2Popup';
import MenuTrigger from '@mui/material/Unstable_Menu2Trigger';

export default function AnchorWidthMenu2() {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button variant="outlined" fullWidth sx={{ maxWidth: 320 }}>
            Project actions
          </Button>
        }
      />
      {/* @focus-start */}
      <MenuPopup sx={{ minWidth: 'var(--anchor-width)' }}>
        <MenuItem>Rename</MenuItem>
        <MenuItem>Archive</MenuItem>
      </MenuPopup>
      {/* @focus-end */}
    </Menu>
  );
}
