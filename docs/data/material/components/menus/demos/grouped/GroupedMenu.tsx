import * as React from 'react';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import ListSubheader from '@mui/material/ListSubheader';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';

export default function GroupedMenu() {
  // @focus-start @padding 1
  const id = React.useId();
  const buttonId = `${id}-button`;
  const menuId = `${id}-menu`;
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div>
      <Button
        id={buttonId}
        aria-controls={open ? menuId : undefined}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={handleClick}
      >
        Dashboard
      </Button>
      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{
          list: {
            'aria-labelledby': buttonId,
            sx: {
              py: 0,
            },
          },
        }}
      >
        <li role="none">
          <ListSubheader
            id={`${id}-category-1`}
            component="div"
            sx={{ backgroundImage: 'var(--Paper-overlay)' }}
          >
            Category 1
          </ListSubheader>
          <List role="group" aria-labelledby={`${id}-category-1`} disablePadding>
            <MenuItem onClick={handleClose}>Option 1</MenuItem>
            <MenuItem onClick={handleClose}>Option 2</MenuItem>
          </List>
        </li>
        <li role="none">
          <ListSubheader
            id={`${id}-category-2`}
            component="div"
            sx={{ backgroundImage: 'var(--Paper-overlay)' }}
          >
            Category 2
          </ListSubheader>
          <List role="group" aria-labelledby={`${id}-category-2`} disablePadding>
            <MenuItem onClick={handleClose}>Option 3</MenuItem>
            <MenuItem onClick={handleClose}>Option 4</MenuItem>
          </List>
        </li>
      </Menu>
    </div>
  );
  // @focus-end
}
