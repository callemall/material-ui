import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';

const image =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="160" height="90"%3E%3Cpath fill="%23245a35" d="M0 0h160v90H0z"/%3E%3C/svg%3E';

export default function CardA11yStates() {
  return (
    <main>
      <h1>Trail guides</h1>
      <Card
        component="article"
        variant="outlined"
        aria-labelledby="forest-trail"
        sx={{ maxWidth: 480, mb: 2 }}
      >
        <CardHeader
          title="Forest trail"
          subheader="A short walk"
          slotProps={{ title: { id: 'forest-trail', component: 'h2' } }}
        />
        <CardMedia
          component="img"
          image={image}
          alt="Deep green forest trail marker"
          sx={{ height: 72 }}
        />
        <CardContent>Follow the river to the bridge.</CardContent>
        <CardActions>
          <a href="#trail-details">View trail details</a>
        </CardActions>
      </Card>
      <Card component="article" aria-labelledby="valley-trail" sx={{ maxWidth: 480, mb: 2 }}>
        <CardHeader
          title="Valley trail"
          slotProps={{ title: { id: 'valley-trail', component: 'h2' } }}
        />
        <CardMedia
          image={image}
          role="img"
          aria-label="Deep green valley trail marker"
          sx={{ height: 72 }}
        />
        <CardContent>The route crosses an open valley.</CardContent>
        <CardMedia image={image} aria-hidden="true" sx={{ height: 24 }} />
      </Card>
      <section id="trail-details">
        <h2>Trail details</h2>
      </section>
    </main>
  );
}
