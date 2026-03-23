import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { NavbarComponent } from "../../../components/navbar/navbar/navbar.component";
import { FaqComponent } from "../../../components/faq/faq.component";
import { RouterLink } from '@angular/router';
import { FooterComponent } from "../../../components/footer/footer.component";

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    FaqComponent,
    RouterLink,
    FooterComponent
],
  templateUrl: './terms.component.html',
  styleUrl: './terms.component.scss'
})
export class TermsComponent {
  readonly heroTitle = signal('Terms & Services');
  readonly introductionTitle = signal('Introduction :');
  readonly introductionCopy = signal('It seems that only fragments of the original text remain in the Lorem Ipsum texts used today. One may speculate that over the course of time certain letters were added or deleted at various positions within the text.');
  readonly agreementsTitle = signal('User Agreements :');
  readonly agreementsIntro = signal("The most well-known dummy text is the 'Lorem Ipsum', which is said to have <b class=\"text-danger-600\">originated</b> in the 16th century. Lorem Ipsum is <b class=\"text-danger-600\">composed</b> in a pseudo-Latin language which more or less <b class=\"text-danger-600\">corresponds</b> to 'proper' Latin. It contains a series of real Latin words. This ancient dummy text is also <b class=\"text-danger-600\">incomprehensible</b>, but it imitates the rhythm of most European languages in Latin script. The <b class=\"text-danger-600\">advantage</b> of its Latin origin and the relative <b class=\"text-danger-600\">meaninglessness</b> of Lorum Ipsum is that the text does not attract attention to itself or distract the viewer's <b class=\"text-danger-600\">attention</b> from the layout.");
  readonly agreementsCopy = signal([
    "There is now an <b class=\"text-danger-600\">abundance</b> of readable dummy texts. These are usually used when a text is <b class=\"text-danger-600\">required purely</b> to fill a space. These alternatives to the classic Lorem Ipsum texts are often amusing and tell short, funny or <b class=\"text-danger-600\">nonsensical</b> stories.",
    "It seems that only <b class=\"text-danger-600\">fragments</b> of the original text remain in the Lorem Ipsum texts used today. One may speculate that over the course of time certain letters were added or deleted at various positions within the text."
  ]);
  readonly restrictionsTitle = signal('Restrictions :');
  readonly restrictionsCopy = signal('You are specifically restricted from all of the following :');
  readonly restrictions = signal([
    'Digital Marketing Solutions for Tomorrow',
    'Our Talented & Experienced Marketing Agency',
    'Create your own skin to match your brand'
  ]);
  readonly faqTitle = signal('Users Question & Answer :');
  readonly acceptLabel = signal('Accept');
  readonly declineLabel = signal('Decline');
}
