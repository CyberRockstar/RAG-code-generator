public class PersonBalanceComparison {

    static class Person {
        String name;
        int age;
        double balance;
        double fees;
        String parent1;
        String parent2;
        String occupation;

        Person(String name, int age, double balance, double fees,
               String parent1, String parent2, String occupation) {
            this.name = name;
            this.age = age;
            this.balance = balance;
            this.fees = fees;
            this.parent1 = parent1;
            this.parent2 = parent2;
            this.occupation = occupation;
        }

        @Override
        public String toString() {
            return String.format(
                "Name: %s\nAge: %d\nBalance: %.2f\nFees: %.2f\nParents: %s, %s\nOccupation: %s",
                name, age, balance, fees, parent1, parent2, occupation);
        }
    }

    public static void main(String[] args) {
        // Person 1
        Person person1 = new Person(
            "Alice Johnson",
            28,
            15000.75,
            200.50,
            "Robert Johnson",
            "Maria Johnson",
            "Software Engineer"
        );

        // Person 2
        Person person2 = new Person(
            "Bob Smith",
            35,
            12000.00,
            150.00,
            "Thomas Smith",
            "Linda Smith",
            "Data Analyst"
        );

        System.out.println("Person 1 Details:");
        System.out.println(person1);
        System.out.println("\nPerson 2 Details:");
        System.out.println(person2);

        System.out.println("\nComparison of Balances:");
        if (person1.balance > person2.balance) {
            System.out.println(person1.name + " has a higher balance.");
        } else if (person2.balance > person1.balance) {
            System.out.println(person2.name + " has a higher balance.");
        } else {
            System.out.println("Both have the same balance.");
        }
    }
}