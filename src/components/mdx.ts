// Components available inside every MDX body without importing them.
import Section from './Section.astro';
import Todo from './Todo.astro';
import Callout from './Callout.astro';
import Compare from './Compare.astro';
import Code from './Code.astro';
import Flow from './Flow.astro';
import Prose from './Prose.astro';
import StaggerSim from './StaggerSim.astro';
import Trailer from './Trailer.astro';

export const mdxComponents = { Section, Todo, Callout, Compare, Code, Flow, Prose, StaggerSim, Trailer };
