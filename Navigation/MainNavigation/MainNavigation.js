import { createStackNavigator } from "@react-navigation/stack";
import Home from "../../Screens/Home/Home";
import { Routes } from "../Routes";
import Chat from "../../Screens/Chat/Chat";
import Notes from "../../Screens/Notes/Notes";
import Reminder from "../../Screens/Reminder/Reminder";
import About from "../../Screens/About/About";
import DailyGoals from "../../Screens/DailyGoals/DailyGoals";
import Summary from "../../Screens/Summary/Summary";
import Quiz from "../../Screens/Quiz/Quiz";
import Cat from "../../Screens/Cat/Cat";
import Payment from "../../Screens/Payment/Payment";
import BigBrains from "../../Screens/BigBrains/BigBrains";
import TermsScreen from "../../Screens/TermsScreen/TermsScreen";
import StudyPlanner from "../../Screens/StudyPlanner/StudyPlanner";
import QuizFromNotes from "../../Screens/QuizFromNotes/QuizFromNotes";
import Progresstracker from "../../Screens/Progresstracker/Progresstracker";

const stack = createStackNavigator();

const MainNavigation = () => {
    return(
        <stack.Navigator screenOptions={{headerShown : false}} initialRouteName={Routes.Home}>
            <stack.Screen name={Routes.Home} component={Home} />
            <stack.Screen name={Routes.Chat} component={Chat} />
            <stack.Screen name={Routes.Notes} component={Notes} />
            <stack.Screen name={Routes.Reminder} component={Reminder} />
            <stack.Screen name={Routes.About} component={About} />
            <stack.Screen name={Routes.DailyGoals} component={DailyGoals} />
            <stack.Screen name={Routes.Summary} component={Summary} />
            <stack.Screen name={Routes.Quiz} component={Quiz} />
            <stack.Screen name={Routes.Cat} component={Cat} />
            <stack.Screen name={Routes.Payment} component={Payment} />
            <stack.Screen name={Routes.BigBrains} component={BigBrains} />
            <stack.Screen name={Routes.TermsScreen} component={TermsScreen} />
            <stack.Screen name={Routes.StudyPlanner} component={StudyPlanner} />
            <stack.Screen name={Routes.QuizFromNotes} component={QuizFromNotes} />
            <stack.Screen name={Routes.Progresstracker} component={Progresstracker} />
        </stack.Navigator>
    )
}

export default MainNavigation;